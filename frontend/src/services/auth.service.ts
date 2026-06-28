import api from './api';
import type { User } from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  async register(data: { username: string; email: string; password: string }): Promise<AuthResponse> {
    const res = await api.post<{ success: boolean; data: AuthResponse }>('/auth/register', data);
    return res.data.data!;
  },

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const res = await api.post<{ success: boolean; data: AuthResponse }>('/auth/login', data);
    return res.data.data!;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout').catch(() => {}); // swallow — JWT is stateless
    localStorage.removeItem('mycloud_token');
    localStorage.removeItem('mycloud_user');
  },

  async getMe(): Promise<User> {
    const res = await api.get<{ success: boolean; data: { user: User } }>('/auth/me');
    return res.data.data!.user;
  },

  async updateProfile(data: { username?: string; email?: string }): Promise<User> {
    const res = await api.patch<{ success: boolean; data: { user: User } }>('/auth/profile', data);
    return res.data.data!.user;
  },

  persistSession(token: string, user: User): void {
    localStorage.setItem('mycloud_token', token);
    localStorage.setItem('mycloud_user', JSON.stringify(user));
  },

  getStoredToken(): string | null {
    return localStorage.getItem('mycloud_token');
  },

  getStoredUser(): User | null {
    const raw = localStorage.getItem('mycloud_user');
    if (!raw) return null;
    try { return JSON.parse(raw) as User; } catch { return null; }
  },
};
