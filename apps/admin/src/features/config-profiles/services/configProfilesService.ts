import { http } from '@/core/api/http';
import type {
  ConfigProfile,
  ConfigProfileCreateInput,
  ConfigProfileUpdateInput,
} from '../types/configProfileTypes';

export const configProfilesService = {
  getAll: async (signal?: AbortSignal): Promise<ConfigProfile[]> => {
    const { data } = await http.get<ConfigProfile[]>('/admin/config-profiles', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<ConfigProfile> => {
    const { data } = await http.get<ConfigProfile>(`/admin/config-profiles/${id}`, { signal });
    return data;
  },

  create: async (input: ConfigProfileCreateInput): Promise<ConfigProfile> => {
    const { data } = await http.post<ConfigProfile>('/admin/config-profiles', input);
    return data;
  },

  update: async (id: string, input: ConfigProfileUpdateInput): Promise<ConfigProfile> => {
    const { data } = await http.put<ConfigProfile>(`/admin/config-profiles/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/config-profiles/${id}`);
  },
};
