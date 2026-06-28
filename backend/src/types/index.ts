// Shared TypeScript types used across the backend

export interface ApiResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface JwtPayload {
  userId: string;
  email: string;
  username: string;
  iat?: number;
  exp?: number;
}

export interface FileDTO {
  id: string;
  name: string;
  mimeType: string;
  size: string; // formatted bytes string for frontend
  sizeBytes: number; // raw number for calculations
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FolderDTO {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  fileCount?: number;
  folderCount?: number;
}

export interface UserDTO {
  id: string;
  username: string;
  email: string;
  storageQuota: number;
  storageQuotaFormatted: string;
  storageUsed: number; // bytes as number (JS safe range up to ~9 PB)
  storageUsedFormatted: string;
  storageRemaining: number;
  storageRemainingFormatted: string;
  storagePercent: number;
  createdAt: string;
}

export interface StorageStats {
  // User-level
  userQuota: number;
  userQuotaFormatted: string;
  userUsed: number;
  userUsedFormatted: string;
  userRemaining: number;
  userRemainingFormatted: string;
  userPercent: number;
  // Disk-level (physical drive where uploads/ lives)
  diskTotal: number | null;
  diskFree: number | null;
  diskUsed: number | null;
  diskTotalFormatted: string | null;
  diskFreeFormatted: string | null;
  diskUsedFormatted: string | null;
  diskPercent: number | null;
}
