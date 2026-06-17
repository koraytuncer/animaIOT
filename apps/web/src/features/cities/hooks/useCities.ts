import { useQuery } from '@tanstack/react-query';
import { citiesService } from '../services/citiesService';

const CITIES_KEY = ['cities'] as const;

export function useCities() {
  return useQuery({
    queryKey: CITIES_KEY,
    queryFn: citiesService.getTaxonomy,
    staleTime: 1000 * 60 * 60,
  });
}
