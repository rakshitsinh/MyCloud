import { prisma } from '../config/database';
import { getDiskStats } from '../utils/storage';
import { formatBytes, storagePercent } from '../utils/format';
import type { StorageStats } from '../types';

export class StorageService {
  async getStats(userId: string): Promise<StorageStats> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { storageUsed: true, storageQuota: true },
    });
    const userQuota = user?.storageQuota ?? 0n;

    const userUsed = user?.storageUsed ?? 0n;
    const userRemaining = userQuota > userUsed ? userQuota - userUsed : 0n;
    const userPercent =
      userQuota > 0n
        ? Math.min(Math.round((Number(userUsed) / Number(userQuota)) * 100), 100)
        : 0;
    const disk = await getDiskStats();

    return {
      userQuota: Number(userQuota),
      userQuotaFormatted: formatBytes(userQuota),
      userUsed: Number(userUsed),
      userUsedFormatted: formatBytes(userUsed),
      userRemaining: Number(userRemaining),
      userRemainingFormatted: formatBytes(userRemaining),
      userPercent,
      diskTotal: disk ? Number(disk.total) : null,
      diskFree: disk ? Number(disk.free) : null,
      diskUsed: disk ? Number(disk.used) : null,
      diskTotalFormatted: disk ? formatBytes(disk.total) : null,
      diskFreeFormatted: disk ? formatBytes(disk.free) : null,
      diskUsedFormatted: disk ? formatBytes(disk.used) : null,
      diskPercent: disk ? storagePercent(disk.used, disk.total) : null,
    };
  }
}

export const storageService = new StorageService();
