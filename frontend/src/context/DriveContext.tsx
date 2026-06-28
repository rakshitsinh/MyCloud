import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { filesService } from '../services/files.service';
import { foldersService } from '../services/folders.service';
import { storageService } from '../services/storage.service';
import { connectSocket, disconnectSocket } from '../services/socket';
import { useAuth } from './AuthContext';
import type {
  FileItem,
  FolderItem,
  StorageStats,
  BreadcrumbItem,
  UploadTask,
  ViewMode,
  SortField,
  SortOrder,
} from '../types';

interface DriveContextValue {
  // Navigation
  currentFolderId: string | null;
  breadcrumb: BreadcrumbItem[];
  navigateTo: (folderId: string | null) => void;

  // Contents
  files: FileItem[];
  folders: FolderItem[];
  isLoading: boolean;
  refresh: () => Promise<void>;

  // Storage
  storageStats: StorageStats | null;
  refreshStats: () => Promise<void>;

  // View
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  sortField: SortField;
  sortOrder: SortOrder;
  setSortField: (f: SortField) => void;
  setSortOrder: (o: SortOrder) => void;

  // Upload
  uploadTasks: UploadTask[];
  uploadFiles: (files: File[]) => Promise<void>;

  // Selection
  selectedIds: Set<string>;
  toggleSelect: (id: string) => void;
  clearSelection: () => void;
}

const DriveContext = createContext<DriveContextValue | null>(null);

export function DriveProvider({ children }: { children: ReactNode }) {
  const { user, token } = useAuth();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<BreadcrumbItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [storageStats, setStorageStats] = useState<StorageStats | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const folderIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user?.id || !token) return;

    const socket = connectSocket(token);

    const onUploadProgress = (payload: {
      fileId?: string;
      filename: string;
      progress: number;
      status: 'uploading' | 'done' | 'error';
    }) => {
      setUploadTasks((prev) => {
        const index = prev.findIndex((task) =>
          payload.fileId ? task.fileId === payload.fileId : task.filename === payload.filename
        );

        if (index === -1) {
          return [
            ...prev,
            {
              id: uuidv4(),
              fileId: payload.fileId,
              filename: payload.filename,
              progress: payload.progress,
              status: payload.status,
            },
          ];
        }

        const next = [...prev];
        next[index] = {
          ...next[index],
          fileId: payload.fileId ?? next[index].fileId,
          progress: payload.progress,
          status: payload.status,
        };
        return next;
      });
    };

    socket.on('upload:progress', onUploadProgress);

    return () => {
      socket.off('upload:progress', onUploadProgress);
      disconnectSocket();
    };
  }, [user?.id, token]);

  const refresh = useCallback(async () => {
    const folderId = folderIdRef.current;
    setIsLoading(true);
    try {
      const [fetchedFiles, fetchedFolders] = await Promise.all([
        filesService.list(folderId),
        foldersService.list(folderId),
      ]);
      setFiles(fetchedFiles);
      setFolders(fetchedFolders);
      setSelectedIds(new Set());
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshStats = useCallback(async () => {
    const stats = await storageService.getStats();
    setStorageStats(stats);
  }, []);

  const navigateTo = useCallback(async (folderId: string | null) => {
    folderIdRef.current = folderId;
    setCurrentFolderId(folderId);
    setSelectedIds(new Set());

    // Build breadcrumb
    if (folderId) {
      const trail = await foldersService.getBreadcrumb(folderId);
      setBreadcrumb(trail);
    } else {
      setBreadcrumb([]);
    }

    setIsLoading(true);
    try {
      const [fetchedFiles, fetchedFolders] = await Promise.all([
        filesService.list(folderId),
        foldersService.list(folderId),
      ]);
      setFiles(fetchedFiles);
      setFolders(fetchedFolders);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uploadFiles = useCallback(async (fileList: File[]) => {
    const tasks: UploadTask[] = fileList.map((f) => ({
      id: uuidv4(),
      filename: f.name,
      progress: 0,
      status: 'uploading',
    }));
    setUploadTasks((prev) => [...prev, ...tasks]);

    try {
      await filesService.upload(fileList, folderIdRef.current, (pct) => {
        setUploadTasks((prev) =>
          prev.map((t) =>
            tasks.some((task) => task.id === t.id)
              ? { ...t, progress: pct, status: pct === 100 ? 'done' : 'uploading' }
              : t
          )
        );
      });

      // Mark all as done
      setUploadTasks((prev) =>
        prev.map((t) =>
          tasks.some((task) => task.id === t.id)
            ? { ...t, progress: 100, status: 'done' }
            : t
        )
      );

      await refresh();
      await refreshStats();

      // Clean up completed tasks after 3 s
      setTimeout(() => {
        setUploadTasks((prev) =>
          prev.filter((t) => !tasks.some((task) => task.id === t.id))
        );
      }, 3000);
    } catch {
      setUploadTasks((prev) =>
        prev.map((t) =>
          tasks.some((task) => task.id === t.id)
            ? { ...t, status: 'error', errorMessage: 'Upload failed' }
            : t
        )
      );
    }
  }, [refresh, refreshStats]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  return (
    <DriveContext.Provider
      value={{
        currentFolderId,
        breadcrumb,
        navigateTo,
        files,
        folders,
        isLoading,
        refresh,
        storageStats,
        refreshStats,
        viewMode,
        setViewMode,
        sortField,
        sortOrder,
        setSortField,
        setSortOrder,
        uploadTasks,
        uploadFiles,
        selectedIds,
        toggleSelect,
        clearSelection,
      }}
    >
      {children}
    </DriveContext.Provider>
  );
}

export function useDrive(): DriveContextValue {
  const ctx = useContext(DriveContext);
  if (!ctx) throw new Error('useDrive must be used within DriveProvider');
  return ctx;
}
