import { Response, NextFunction } from 'express';
import { folderService } from '../services/folder.service';
import { createFolderSchema, renameFolderSchema, moveFolderSchema } from '../validators/folder.validator';
import type { AuthRequest } from '../middleware/auth.middleware';

export const folderController = {
  async list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const parentId = (req.query.parentId as string) || null;
      const folders = await folderService.listFolders(req.user!.id, parentId);
      res.json({ success: true, data: { folders } });
    } catch (err) {
      next(err);
    }
  },

  async get(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const folder = await folderService.getFolder(req.user!.id, req.params.id);
      res.json({ success: true, data: { folder } });
    } catch (err) {
      next(err);
    }
  },

  async create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = createFolderSchema.parse(req.body);
      const folder = await folderService.createFolder(req.user!.id, input);
      res.status(201).json({ success: true, data: { folder } });
    } catch (err) {
      next(err);
    }
  },

  async rename(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = renameFolderSchema.parse(req.body);
      const folder = await folderService.renameFolder(req.user!.id, req.params.id, input);
      res.json({ success: true, data: { folder } });
    } catch (err) {
      next(err);
    }
  },

  async move(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = moveFolderSchema.parse(req.body);
      const folder = await folderService.moveFolder(req.user!.id, req.params.id, input);
      res.json({ success: true, data: { folder } });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await folderService.deleteFolder(req.user!.id, req.params.id);
      res.json({ success: true, message: 'Folder deleted' });
    } catch (err) {
      next(err);
    }
  },

  async breadcrumb(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const trail = await folderService.getBreadcrumb(req.user!.id, req.params.id);
      res.json({ success: true, data: { breadcrumb: trail } });
    } catch (err) {
      next(err);
    }
  },
};
