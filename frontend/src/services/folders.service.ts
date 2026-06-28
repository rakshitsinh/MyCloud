import api from './api';
import type { FolderItem, BreadcrumbItem } from '../types';

export const foldersService = {
  async list(parentId: string | null): Promise<FolderItem[]> {
    const params = parentId ? { parentId } : {};
    const res = await api.get<{ success: boolean; data: { folders: FolderItem[] } }>(
      '/folders',
      { params }
    );
    return res.data.data!.folders;
  },

  async create(name: string, parentId: string | null): Promise<FolderItem> {
    const res = await api.post<{ success: boolean; data: { folder: FolderItem } }>('/folders', {
      name,
      parentId,
    });
    return res.data.data!.folder;
  },

  async rename(folderId: string, name: string): Promise<FolderItem> {
    const res = await api.patch<{ success: boolean; data: { folder: FolderItem } }>(
      `/folders/${folderId}/rename`,
      { name }
    );
    return res.data.data!.folder;
  },

  async move(folderId: string, parentId: string | null): Promise<FolderItem> {
    const res = await api.patch<{ success: boolean; data: { folder: FolderItem } }>(
      `/folders/${folderId}/move`,
      { parentId }
    );
    return res.data.data!.folder;
  },

  async delete(folderId: string): Promise<void> {
    await api.delete(`/folders/${folderId}`);
  },

  async getBreadcrumb(folderId: string): Promise<BreadcrumbItem[]> {
    const res = await api.get<{ success: boolean; data: { breadcrumb: BreadcrumbItem[] } }>(
      `/folders/${folderId}/breadcrumb`
    );
    return res.data.data!.breadcrumb;
  },
};
