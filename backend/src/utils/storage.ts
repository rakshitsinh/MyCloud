import path from 'path';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import { uploadDir } from '../config/multer';

/**
 * Returns the absolute path to a physical file on disk given its stored filename.
 */
export function getPhysicalPath(physicalName: string): string {
  return path.join(uploadDir, physicalName);
}

/**
 * Deletes a physical file from disk. Silently succeeds if file doesn't exist.
 */
export async function deletePhysicalFile(physicalName: string): Promise<void> {
  const filePath = getPhysicalPath(physicalName);
  try {
    await fs.unlink(filePath);
  } catch (err: unknown) {
    // Ignore ENOENT (file already gone), re-throw others
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw err;
    }
  }
}

/**
 * Checks whether a physical file exists on disk.
 */
export function physicalFileExists(physicalName: string): boolean {
  return existsSync(getPhysicalPath(physicalName));
}

/**
 * Returns disk usage statistics for the upload directory's volume.
 * Falls back to null if the check fails.
 */
export async function getDiskStats(): Promise<{
  total: bigint;
  free: bigint;
  used: bigint;
} | null> {
  try {
    // check-disk-space is a pure-JS package (no native compilation required)
    const checkDiskSpace = await import('check-disk-space');
    const fn = checkDiskSpace.default ?? checkDiskSpace;
    const stats = await (fn as (path: string) => Promise<{ diskPath: string; free: number; size: number }>)(uploadDir);
    const total = BigInt(Math.round(stats.size));
    const free = BigInt(Math.round(stats.free));
    const used = total - free;
    return { total, free, used };
  } catch {
    return null;
  }
}
