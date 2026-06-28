import { Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { registerSchema, loginSchema, updateProfileSchema } from '../validators/auth.validator';
import type { AuthRequest } from '../middleware/auth.middleware';

export const authController = {
  async register(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = registerSchema.parse(req.body);
      const result = await authService.register(input);
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },

  async login(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = loginSchema.parse(req.body);
      const result = await authService.login(input);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },

  async me(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.getProfile(req.user!.id);
      res.json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = updateProfileSchema.parse(req.body);
      const user = await authService.updateProfile(req.user!.id, input);
      res.json({ success: true, data: { user } });
    } catch (err) {
      next(err);
    }
  },

  async logout(_req: AuthRequest, res: Response): Promise<void> {
    // JWT is stateless — client discards the token; acknowledge the request
    res.json({ success: true, message: 'Logged out successfully' });
  },
};
