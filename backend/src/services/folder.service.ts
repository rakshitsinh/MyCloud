import { prisma } from '../config/database';
import { AppError } from '../middleware/error.middleware';
import { deletePhysicalFile } from '../utils/storage';
import { formatBytes } from '../utils/format';
import type { CreateFolderInput, RenameFolderInput, MoveFolderInput } from '../validators/folder.validator';
import type { FolderDTO } from '../types';

export class FolderService {
  /**
   * List folders within a parent (null = root).
   */
  async listFolders(ownerId: string, parentId: string | null): Promise<FolderDTO[]> {
    const folders = await prisma.folder.findMany({
      where: { ownerId, parentId: parentId ?? null },
      include: {
        _count: { select: { children: true, files: true } },
      },
      orderBy: { name: 'asc' },
    });

    return folders.map((f) => ({
      id: f.id,
      name: f.name,
      parentId: f.parentId,
      createdAt: f.createdAt.toISOString(),
      updatedAt: f.updatedAt.toISOString(),
      fileCount: f._count.files,
      folderCount: f._count.children,
    }));
  }

  /**
   * Get a single folder (verifying ownership).
   */
  async getFolder(ownerId: string, folderId: string): Promise<FolderDTO> {
    const folder = await prisma.folder.findFirst({
      where: { id: folderId, ownerId },
      include: { _count: { select: { children: true, files: true } } },
    });

    if (!folder) throw new AppError('Folder not found', 404);

    return {
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      createdAt: folder.createdAt.toISOString(),
      updatedAt: folder.updatedAt.toISOString(),
      fileCount: folder._count.files,
      folderCount: folder._count.children,
    };
  }

  /**
   * Create a new folder under a parent (null = root).
   */
  async createFolder(ownerId: string, input: CreateFolderInput): Promise<FolderDTO> {
    const parentId = input.parentId ?? null;

    // Verify parent exists and belongs to user
    if (parentId) {
      const parent = await prisma.folder.findFirst({
        where: { id: parentId, ownerId },
      });
      if (!parent) throw new AppError('Parent folder not found', 404);
    }

    // Check for duplicate name within same parent
    const duplicate = await prisma.folder.findFirst({
      where: { ownerId, parentId, name: input.name },
    });
    if (duplicate) throw new AppError('A folder with this name already exists', 409);

    const folder = await prisma.folder.create({
      data: { ownerId, parentId, name: input.name },
      include: { _count: { select: { children: true, files: true } } },
    });

    return {
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      createdAt: folder.createdAt.toISOString(),
      updatedAt: folder.updatedAt.toISOString(),
      fileCount: 0,
      folderCount: 0,
    };
  }

  /**
   * Rename a folder.
   */
  async renameFolder(ownerId: string, folderId: string, input: RenameFolderInput): Promise<FolderDTO> {
    const folder = await prisma.folder.findFirst({ where: { id: folderId, ownerId } });
    if (!folder) throw new AppError('Folder not found', 404);

    // Check for name conflict in same parent
    const duplicate = await prisma.folder.findFirst({
      where: { ownerId, parentId: folder.parentId, name: input.name, id: { not: folderId } },
    });
    if (duplicate) throw new AppError('A folder with this name already exists', 409);

    const updated = await prisma.folder.update({
      where: { id: folderId },
      data: { name: input.name },
      include: { _count: { select: { children: true, files: true } } },
    });

    return {
      id: updated.id,
      name: updated.name,
      parentId: updated.parentId,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      fileCount: updated._count.files,
      folderCount: updated._count.children,
    };
  }

  /**
   * Move a folder to a new parent.
   */
  async moveFolder(ownerId: string, folderId: string, input: MoveFolderInput): Promise<FolderDTO> {
    const folder = await prisma.folder.findFirst({ where: { id: folderId, ownerId } });
    if (!folder) throw new AppError('Folder not found', 404);

    // Prevent moving folder into itself or its own descendant
    if (input.parentId) {
      if (input.parentId === folderId) {
        throw new AppError('Cannot move a folder into itself', 400);
      }
      const isDescendant = await this.isDescendant(folderId, input.parentId, ownerId);
      if (isDescendant) {
        throw new AppError('Cannot move a folder into its own subfolder', 400);
      }

      const target = await prisma.folder.findFirst({ where: { id: input.parentId, ownerId } });
      if (!target) throw new AppError('Target folder not found', 404);
    }

    const updated = await prisma.folder.update({
      where: { id: folderId },
      data: { parentId: input.parentId },
      include: { _count: { select: { children: true, files: true } } },
    });

    return {
      id: updated.id,
      name: updated.name,
      parentId: updated.parentId,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      fileCount: updated._count.files,
      folderCount: updated._count.children,
    };
  }

  /**
   * Delete a folder and all its contents recursively.
   * Also updates the owner's storageUsed counter.
   */
  async deleteFolder(ownerId: string, folderId: string): Promise<void> {
    const folder = await prisma.folder.findFirst({ where: { id: folderId, ownerId } });
    if (!folder) throw new AppError('Folder not found', 404);

    // Collect all file records inside this folder tree
    const files = await this.collectAllFiles(folderId, ownerId);
    const totalSize = files.reduce((sum, f) => sum + f.size, 0n);

    // Delete physical files from disk
    for (const file of files) {
      await deletePhysicalFile(file.physicalName);
    }

    // Cascade-delete folder (DB handles children/files via onDelete: Cascade)
    await prisma.folder.delete({ where: { id: folderId } });

    // Decrement storageUsed
    if (totalSize > 0n) {
      await prisma.user.update({
        where: { id: ownerId },
        data: { storageUsed: { decrement: totalSize } },
      });
    }
  }

  /**
   * Build breadcrumb trail from root to a given folder.
   */
  async getBreadcrumb(ownerId: string, folderId: string): Promise<Array<{ id: string; name: string }>> {
    const trail: Array<{ id: string; name: string }> = [];
    let currentId: string | null = folderId;

    while (currentId) {
      const folder: { id: string; name: string; parentId: string | null } | null =
        await prisma.folder.findFirst({
        where: { id: currentId, ownerId },
        select: { id: true, name: true, parentId: true },
      });
      if (!folder) break;
      trail.unshift({ id: folder.id, name: folder.name });
      currentId = folder.parentId;
    }

    return trail;
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  /** Recursively collect all File records under a folder tree. */
  private async collectAllFiles(
    folderId: string,
    ownerId: string
  ): Promise<Array<{ physicalName: string; size: bigint }>> {
    const files = await prisma.file.findMany({
      where: { folderId, ownerId },
      select: { physicalName: true, size: true },
    });

    const children = await prisma.folder.findMany({
      where: { parentId: folderId, ownerId },
      select: { id: true },
    });

    const childFiles = await Promise.all(
      children.map((c) => this.collectAllFiles(c.id, ownerId))
    );

    return [...files, ...childFiles.flat()];
  }

  /** Returns true if targetId is a descendant of ancestorId. */
  private async isDescendant(
    ancestorId: string,
    targetId: string,
    ownerId: string
  ): Promise<boolean> {
    const children = await prisma.folder.findMany({
      where: { parentId: ancestorId, ownerId },
      select: { id: true },
    });

    for (const child of children) {
      if (child.id === targetId) return true;
      if (await this.isDescendant(child.id, targetId, ownerId)) return true;
    }
    return false;
  }
}

export const folderService = new FolderService();
