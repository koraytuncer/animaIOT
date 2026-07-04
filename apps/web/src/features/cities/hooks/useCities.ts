import { useQuery } from '@tanstack/react-query';
import { citiesService } from '../services/citiesService';

/**
 * countryCode verilirse o ülkenin şehirlerini çeker (form modu).
 * Verilmezse tüm şehirleri çeker (tablo/görüntüleme modu).
 */
export function useCities(countryCode?: string, usePartnerClient = false) {
  return useQuery({
    queryKey: ['cities', countryCode ?? 'all', usePartnerClient],
    queryFn: () => citiesService.getTaxonomy(countryCode, usePartnerClient),
    staleTime: Infinity,
  });
}

