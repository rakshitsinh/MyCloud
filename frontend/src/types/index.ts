// ─── API Types (mirrors backend DTOs) ────────────────────────────────────────

export interface User {
  id: string;
  username: string;
  email: string;
  storageQuota: number;
  storageQuotaFormatted: string;
  storageUsed: number;
  storageUsedFormatted: string;
  storageRemaining: number;
  storageRemainingFormatted: string;
  storagePercent: number;
  createdAt: string;
}

export interface FileItem {
  id: string;
  name: string;
  mimeType: string;
  size: string;          // formatted e.g. "1.2 MB"
  sizeBytes: number;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  fileCount?: number;
  folderCount?: number;
}

export interface StorageStats {
  userQuota: number;
  userQuotaFormatted: string;
  userUsed: number;
  userUsedFormatted: string;
  userRemaining: number;
  userRemainingFormatted: string;
  userPercent: number;
  diskTotal: number | null;
  diskFree: number | null;
  diskUsed: number | null;
  diskTotalFormatted: string | null;
  diskFreeFormatted: string | null;
  diskUsedFormatted: string | null;
  diskPercent: number | null;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

// ─── UI State Types ───────────────────────────────────────────────────────────

export type ViewMode = 'grid' | 'list';

export type SortField = 'name' | 'size' | 'createdAt' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

export interface DriveItem {
  type: 'file' | 'folder';
  item: FileItem | FolderItem;
}

export interface UploadTask {
  id: string;            // temp client-side ID
  filename: string;
  fileId?: string;
  progress: number;      // 0-100
  status: 'uploading' | 'done' | 'error';
  errorMessage?: string;
}

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  item: DriveItem | null;
}
