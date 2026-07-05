import { http } from '@/api/http';
import type { Animal } from '../types/animalTypes';
import type { AnimalDetail } from '../types/animalDetailTypes';

export const animalsService = {
  getAll: async (farmId?: string, signal?: AbortSignal): Promise<Animal[]> => {
    const { data } = await http.get<Animal[]>('/animals', {
      params: farmId ? { farmId } : undefined,
      signal,
    });
    return data;
  },

  getDetail: async (id: string): Promise<AnimalDetail> => {
    const { data } = await http.get<AnimalDetail>(`/animals/${id}/detail`);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/animals/${id}`);
  },
};
