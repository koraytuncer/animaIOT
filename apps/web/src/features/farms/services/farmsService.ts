import { http } from '@/core/api/http';
import type { Farm } from '../types/farmTypes';
import type { FarmFormValues } from '../schemas/farmSchema';

export const farmsService = {
  getAll: async (): Promise<Farm[]> => {
    const { data } = await http.get<Farm[]>('/farms');
    return data;
  },

  create: async (input: FarmFormValues, silentSuccess = false): Promise<Farm> => {
    const { data } = await http.post<Farm>('/farms', input, { silentSuccess });
    return data;
  },

  update: async (id: string, input: FarmFormValues): Promise<Farm> => {
    const { data } = await http.put<Farm>(`/farms/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/farms/${id}`);
  },
};
