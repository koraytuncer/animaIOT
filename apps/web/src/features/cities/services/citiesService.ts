import { http } from '@/core/api/http';
import type { CityTaxonomy } from '../types/cityTaxonomyTypes';

export const citiesService = {
  getTaxonomy: async (countryCode?: string): Promise<CityTaxonomy> => {
    const { data } = await http.get<CityTaxonomy>('/cities', {
      params: countryCode ? { country: countryCode } : undefined,
    });
    return data;
  },
};
