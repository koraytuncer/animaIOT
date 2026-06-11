import { http } from '@/core/api/http';
import type { Animal } from '../types/animalTypes';
import type { AnimalFormValues } from '../schemas/animalSchema';

export const animalsService = {
  getAll: async (farmId?: string): Promise<Animal[]> => {
    const { data } = await http.get<Animal[]>('/animals', {
      params: farmId ? { farmId } : undefined,
    });
    return data;
  },

  create: async (input: AnimalFormValues): Promise<Animal> => {
    const { data } = await http.post<Animal>('/animals', input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/animals/${id}`);
  },
};
