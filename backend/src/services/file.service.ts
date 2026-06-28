import path from 'path';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { getPhysicalPath, deletePhysicalFile } from '../utils/storage';
import { formatBytes } from '../utils/format';
import { emitUploadProgress } from '../socket';
import type { RenameFileInput, MoveFileInput } from '../validators/file.validator';
import type { FileDTO } from '../types';

export class FileService {
  /**
   * List files in a folder (null = root).
   */
  async listFiles(ownerId: string, folderId: string | null): Promise<FileDTO[]> {
    const files = await prisma.file.findMany({
      where: { ownerId, folderId: folderId ?? null },
      orderBy: { name: 'asc' },
    });

    return files.map(this.toDTO);
  }

  /**
   * Get a single file record (verifying ownership).
   */
  async getFile(ownerId: string, fileId: string): Promise<FileDTO> {
    const file = await prisma.file.findFirst({ where: { id: fileId, ownerId } });
    if (!file) throw new AppError('File not found', 404);
    return this.toDTO(file);
  }

  async recordUploads(
    ownerId: string,
    folderId: string | null,
    uploadedFiles: Express.Multer.File[]
  ): Promise<FileDTO[]> {
    if (uploadedFiles.length === 0) return [];

    try {
      const created = await prisma.$transaction(async (tx) => {
        // Verify folder exists and belongs to user
        if (folderId) {
          const folder = await tx.folder.findFirst({ where: { id: folderId, ownerId } });
          if (!folder) throw new AppError('Target folder not found', 404);
        }

        const user = await tx.user.findUnique({
          where: { id: ownerId },
          select: { storageUsed: true, storageQuota: true },
        });
        if (!user) throw new AppError('User not found', 404);

        const incomingSize = uploadedFiles.reduce((sum, file) => sum + BigInt(file.size), 0n);
        if (user.storageUsed + incomingSize > user.storageQuota) {
          const remaining = user.storageQuota > user.storageUsed ? user.storageQuota - user.storageUsed : 0n;
          throw new AppError(
            `Storage quota exceeded. Remaining space: ${formatBytes(remaining)}.`,
            413
          );
        }

        const createdFiles: Array<{
          id: string;
          name: string;
          mimeType: string;
          size: bigint;
          folderId: string | null;
          createdAt: Date;
          updatedAt: Date;
        }> = [];

        let completed = 0;
        for (const uploadedFile of uploadedFiles) {
          emitUploadProgress(ownerId, {
            filename: uploadedFile.originalname,
            progress: Math.round((completed / uploadedFiles.length) * 100),
            status: 'uploading',
          });

          const displayName = await this.resolveUniqueNameTx(
            tx,
            ownerId,
            folderId,
            uploadedFile.originalname
          );
          const size = BigInt(uploadedFile.size);
          const file = await tx.file.create({
            data: {
              ownerId,
              folderId,
              name: displayName,
              physicalName: uploadedFile.filename,
              mimeType: uploadedFile.mimetype || 'application/octet-stream',
              size,
            },
          });

          createdFiles.push(file);
          completed++;

          emitUploadProgress(ownerId, {
            fileId: file.id,
            filename: file.name,
            progress: Math.round((completed / uploadedFiles.length) * 100),
            status: 'uploading',
          });
        }

        await tx.user.update({
          where: { id: ownerId },
          data: { storageUsed: { increment: incomingSize } },
        });

        return createdFiles;
      });

      for (const file of created) {
        emitUploadProgress(ownerId, {
          fileId: file.id,
          filename: file.name,
          progress: 100,
          status: 'done',
        });
      }

      return created.map(this.toDTO);
    } catch (err) {
      await Promise.all(uploadedFiles.map((file) => deletePhysicalFile(file.filename)));
      emitUploadProgress(ownerId, {
        filename: uploadedFiles[0]?.originalname ?? 'upload',
        progress: 0,
        status: 'error',
      });
      throw err;
    }
  }

  /**
   * Rename a file.
   */
  async renameFile(ownerId: string, fileId: string, input: RenameFileInput): Promise<FileDTO> {
    const file = await prisma.file.findFirst({ where: { id: fileId, ownerId } });
    if (!file) throw new AppError('File not found', 404);

    const duplicate = await prisma.file.findFirst({
      where: { ownerId, folderId: file.folderId, name: input.name, id: { not: fileId } },
    });
    if (duplicate) throw new AppError('A file with this name already exists', 409);

    const updated = await prisma.file.update({
      where: { id: fileId },
      data: { name: input.name },
    });

    return this.toDTO(updated);
  }

  /**
   * Move a file to a different folder.
   */
  async moveFile(ownerId: string, fileId: string, input: MoveFileInput): Promise<FileDTO> {
    const file = await prisma.file.findFirst({ where: { id: fileId, ownerId } });
    if (!file) throw new AppError('File not found', 404);

    if (input.folderId) {
      const target = await prisma.folder.findFirst({ where: { id: input.folderId, ownerId } });
      if (!target) throw new AppError('Target folder not found', 404);
    }

    const duplicate = await prisma.file.findFirst({
      where: { ownerId, folderId: input.folderId, name: file.name, id: { not: fileId } },
    });
    if (duplicate) throw new AppError('A file with the same name exists in the target folder', 409);

    const updated = await prisma.file.update({
      where: { id: fileId },
      data: { folderId: input.folderId },
    });

    return this.toDTO(updated);
  }

  /**
   * Delete a file record and its physical counterpart from disk.
   */
  async deleteFile(ownerId: string, fileId: string): Promise<void> {
    const file = await prisma.file.findFirst({ where: { id: fileId, ownerId } });
    if (!file) throw new AppError('File not found', 404);

    // Remove physical file first, then DB record
    await deletePhysicalFile(file.physicalName);

    await prisma.$transaction([
      prisma.file.delete({ where: { id: fileId } }),
      prisma.user.update({
        where: { id: ownerId },
        data: { storageUsed: { decrement: file.size } },
      }),
    ]);
  }

  /**
   * Returns the physical path for streaming/download.
   */
  async getDownloadInfo(
    ownerId: string,
    fileId: string
  ): Promise<{ physicalPath: string; name: string; mimeType: string }> {
    const file = await prisma.file.findFirst({ where: { id: fileId, ownerId } });
    if (!file) throw new AppError('File not found', 404);

    return {
      physicalPath: getPhysicalPath(file.physicalName),
      name: file.name,
      mimeType: file.mimeType,
    };
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  /**
   * If "report.pdf" already exists, returns "report (1).pdf", etc.
   */
  private async resolveUniqueNameTx(
    tx: Prisma.TransactionClient,
    ownerId: string,
    folderId: string | null,
    originalName: string
  ): Promise<string> {
    const ext = path.extname(originalName);
    const base = path.basename(originalName, ext);

    let candidate = originalName;
    let counter = 1;

    while (true) {
      const existing = await tx.file.findFirst({
        where: { ownerId, folderId, name: candidate },
      });
      if (!existing) break;
      candidate = `${base} (${counter})${ext}`;
      counter++;
    }

    return candidate;
  }

  private toDTO(file: {
    id: string;
    name: string;
    mimeType: string;
    size: bigint;
    folderId: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): FileDTO {
    return {
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      size: formatBytes(file.size),
      sizeBytes: Number(file.size),
      folderId: file.folderId,
      createdAt: file.createdAt.toISOString(),
      updatedAt: file.updatedAt.toISOString(),
    };
  }
}

export const fileService = new FileService();
