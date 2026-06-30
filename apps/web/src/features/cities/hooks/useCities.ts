import { useQuery } from '@tanstack/react-query';
import { citiesService } from '../services/citiesService';

/**
 * countryCode verilirse o ülkenin şehirlerini çeker (form modu).
 * Verilmezse tüm şehirleri çeker (tablo/görüntüleme modu).
 */
export function useCities(countryCode?: string, useFirmaClient = false) {
  return useQuery({
    queryKey: ['cities', countryCode ?? 'all', useFirmaClient],
    queryFn: () => citiesService.getTaxonomy(countryCode, useFirmaClient),
    staleTime: Infinity,
  });
}

