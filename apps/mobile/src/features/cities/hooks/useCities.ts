import { useQuery } from '@tanstack/react-query';
import { citiesService } from '../services/citiesService';

export function useCities(countryCode?: string) {
  return useQuery({
    queryKey: ['cities', countryCode ?? 'all'],
    queryFn: () => citiesService.getTaxonomy(countryCode),
    staleTime: Infinity,
  });
}
