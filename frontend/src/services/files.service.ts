import api from './api';
import type { FileItem } from '../types';

export const filesService = {
  async list(folderId: string | null): Promise<FileItem[]> {
    const params = folderId ? { folderId } : {};
    const res = await api.get<{ success: boolean; data: { files: FileItem[] } }>('/files', { params });
    return res.data.data!.files;
  },

  async upload(
    files: File[],
    folderId: string | null,
    onProgress?: (percent: number) => void
  ): Promise<FileItem[]> {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    if (folderId) form.append('folderId', folderId);

    const res = await api.post<{ success: boolean; data: { files: FileItem[] } }>(
      '/files/upload',
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total && onProgress) {
            onProgress(Math.round((evt.loaded / evt.total) * 100));
          }
        },
      }
    );
    return res.data.data!.files;
  },

  async rename(fileId: string, name: string): Promise<FileItem> {
    const res = await api.patch<{ success: boolean; data: { file: FileItem } }>(
      `/files/${fileId}/rename`,
      { name }
    );
    return res.data.data!.file;
  },

  async move(fileId: string, folderId: string | null): Promise<FileItem> {
    const res = await api.patch<{ success: boolean; data: { file: FileItem } }>(
      `/files/${fileId}/move`,
      { folderId }
    );
    return res.data.data!.file;
  },

  async delete(fileId: string): Promise<void> {
    await api.delete(`/files/${fileId}`);
  },

  getDownloadUrl(fileId: string): string {
    const token = localStorage.getItem('mycloud_token');
    return `/api/files/${fileId}/download?token=${token}`;
  },

  downloadFile(fileId: string, filename: string): void {
    const token = localStorage.getItem('mycloud_token') ?? '';
    // Use Axios so the auth header is sent
    api
      .get(`/files/${fileId}/download`, { responseType: 'blob' })
      .then((res) => {
        const url = URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      });
  },
};
