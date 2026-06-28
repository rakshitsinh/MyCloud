import { z } from 'zod';

export const createFolderSchema = z.object({
  name: z
    .string()
    .min(1, 'Folder name is required')
    .max(255, 'Folder name is too long')
    .regex(/^[^/\\:*?"<>|]+$/, 'Folder name contains invalid characters'),
  parentId: z.string().uuid().nullable().optional(),
});

export const renameFolderSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(255, 'Name is too long')
    .regex(/^[^/\\:*?"<>|]+$/, 'Name contains invalid characters'),
});

export const moveFolderSchema = z.object({
  parentId: z.string().uuid().nullable(),
});

export type CreateFolderInput = z.infer<typeof createFolderSchema>;
export type RenameFolderInput = z.infer<typeof renameFolderSchema>;
export type MoveFolderInput = z.infer<typeof moveFolderSchema>;
