import { Response, NextFunction } from 'express';
import { fileService } from '../services/file.service';
import { renameFileSchema, moveFileSchema } from '../validators/file.validator';
import type { AuthRequest } from '../middleware/auth.middleware';
import fs from 'fs';

export const fileController = {
  async list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const folderId = (req.query.folderId as string) || null;
      const files = await fileService.listFiles(req.user!.id, folderId);
      res.json({ success: true, data: { files } });
    } catch (err) {
      next(err);
    }
  },

  async get(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const file = await fileService.getFile(req.user!.id, req.params.id);
      res.json({ success: true, data: { file } });
    } catch (err) {
      next(err);
    }
  },

  async upload(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        res.status(400).json({ success: false, message: 'No files uploaded' });
        return;
      }

      const folderId = (req.body.folderId as string) || null;
      const uploadedFiles = req.files as Express.Multer.File[];
      const results = await fileService.recordUploads(req.user!.id, folderId, uploadedFiles);

      res.status(201).json({ success: true, data: { files: results } });
    } catch (err) {
      next(err);
    }
  },

  async download(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const info = await fileService.getDownloadInfo(req.user!.id, req.params.id);

      if (!fs.existsSync(info.physicalPath)) {
        res.status(404).json({ success: false, message: 'File data not found on disk' });
        return;
      }

      res.setHeader('Content-Type', info.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(info.name)}"`
      );

      const stream = fs.createReadStream(info.physicalPath);
      stream.pipe(res);
      stream.on('error', next);
    } catch (err) {
      next(err);
    }
  },

  async rename(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = renameFileSchema.parse(req.body);
      const file = await fileService.renameFile(req.user!.id, req.params.id, input);
      res.json({ success: true, data: { file } });
    } catch (err) {
      next(err);
    }
  },

  async move(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = moveFileSchema.parse(req.body);
      const file = await fileService.moveFile(req.user!.id, req.params.id, input);
      res.json({ success: true, data: { file } });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await fileService.deleteFile(req.user!.id, req.params.id);
      res.json({ success: true, message: 'File deleted' });
    } catch (err) {
      next(err);
    }
  },
};
