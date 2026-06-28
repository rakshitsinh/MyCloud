import { z } from 'zod';

export const renameFileSchema = z.object({
  name: z
    .string()
    .min(1, 'File name is required')
    .max(255, 'File name is too long')
    .regex(/^[^/\\:*?"<>|]+$/, 'File name contains invalid characters'),
});

export const moveFileSchema = z.object({
  folderId: z.string().uuid().nullable(),
});

export type RenameFileInput = z.infer<typeof renameFileSchema>;
export type MoveFileInput = z.infer<typeof moveFileSchema>;
