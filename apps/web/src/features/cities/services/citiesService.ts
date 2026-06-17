import { http } from '@/core/api/http';
import type { CityTaxonomy } from '../types/cityTaxonomyTypes';

export const citiesService = {
  getTaxonomy: async (): Promise<CityTaxonomy> => {
    const { data } = await http.get<CityTaxonomy>('/cities');
    return data;
  },
};
