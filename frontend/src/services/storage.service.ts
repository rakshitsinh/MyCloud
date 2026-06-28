import api from './api';
import type { StorageStats } from '../types';

export const storageService = {
  async getStats(): Promise<StorageStats> {
    const res = await api.get<{ success: boolean; data: StorageStats }>('/storage/stats');
    return res.data.data!;
  },
};
