import { http } from '@/core/api/http';
import { firmaHttp } from '@/core/api/firmaHttp';
import type { CityTaxonomy } from '../types/cityTaxonomyTypes';

export const citiesService = {
  getTaxonomy: async (countryCode?: string, useFirmaClient = false): Promise<CityTaxonomy> => {
    const client = useFirmaClient ? firmaHttp : http;
    const { data } = await client.get<CityTaxonomy>('/cities', {
      params: countryCode ? { country: countryCode } : undefined,
    });
    return data;
  },
};

