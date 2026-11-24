import { http } from '@/api/http';
import type { Animal } from '../types/animalTypes';
import type { AnimalDetail, AnimalHistoryPoint } from '../types/animalDetailTypes';
import type { AnimalCreateValues, AnimalUpdateValues } from '../schemas/animalSchema';

export const animalsService = {
  getAll: async (farmId?: string, signal?: AbortSignal): Promise<Animal[]> => {
    const { data } = await http.get<Animal[]>('/animals', {
      params: farmId ? { farmId } : undefined,
      signal,
    });
    return data;
  },

  getDetail: async (id: string, signal?: AbortSignal): Promise<AnimalDetail> => {
    const { data } = await http.get<AnimalDetail>(`/animals/${id}/detail`, { signal });
    return data;
  },

  getHistory: async (
    id: string,
    from?: string,
    to?: string,
    signal?: AbortSignal,
  ): Promise<AnimalHistoryPoint[]> => {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    const { data } = await http.get<AnimalHistoryPoint[]>(`/animals/${id}/history`, { params, signal });
    return data;
  },

  checkEarTag: async (earTag: string, excludeId?: string): Promise<{ exists: boolean }> => {
    const params: Record<string, string> = { earTag };
    if (excludeId) params.excludeId = excludeId;
    const { data } = await http.get<{ exists: boolean }>('/animals/check-ear-tag', { params });
    return data;
  },

  create: async (input: AnimalCreateValues & { farmId: string }): Promise<Animal> => {
    const { data } = await http.post<Animal>('/animals', input);
    return data;
  },

  update: async (id: string, input: AnimalUpdateValues): Promise<Animal> => {
    const { data } = await http.put<Animal>(`/animals/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/animals/${id}`);
  },
};
