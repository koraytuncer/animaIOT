import { http } from '@/core/api/http';
import type { AnimalTaxonomy } from '../types/animalTaxonomyTypes';

export const animalTaxonomyService = {
  getTaxonomy: async (): Promise<AnimalTaxonomy> => {
    const { data } = await http.get<AnimalTaxonomy>('/animals/taxonomy');
    return data;
  },
};
