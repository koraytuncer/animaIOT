import { http } from '@/core/api/http';
import type { AdminUser } from '../types/adminUserTypes';
import type { AdminUserCreateInput, AdminUserUpdateInput } from '../schemas/adminUserSchema';

export const adminUsersService = {
  getAll: async (signal?: AbortSignal): Promise<AdminUser[]> => {
    const { data } = await http.get<AdminUser[]>('/admin/users', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<AdminUser> => {
    const { data } = await http.get<AdminUser>(`/admin/users/${id}`, { signal });
    return data;
  },

  create: async (input: AdminUserCreateInput): Promise<AdminUser> => {
    const { data } = await http.post<AdminUser>('/admin/users', input);
    return data;
  },

  update: async (id: string, input: AdminUserUpdateInput): Promise<AdminUser> => {
    const { data } = await http.put<AdminUser>(`/admin/users/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/users/${id}`);
  },
};
