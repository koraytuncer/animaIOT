import { http } from '@/core/api/http';
import { partnerHttp } from '@/core/api/partnerHttp';
import type { CityTaxonomy } from '../types/cityTaxonomyTypes';

export const citiesService = {
  getTaxonomy: async (countryCode?: string, usePartnerClient = false): Promise<CityTaxonomy> => {
    const client = usePartnerClient ? partnerHttp : http;
    const { data } = await client.get<CityTaxonomy>('/cities', {
      params: countryCode ? { country: countryCode } : undefined,
    });
    return data;
  },
};

