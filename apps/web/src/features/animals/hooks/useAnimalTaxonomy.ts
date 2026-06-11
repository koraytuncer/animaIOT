import { useQuery } from '@tanstack/react-query';
import { animalTaxonomyService } from '../services/animalTaxonomyService';

const TAXONOMY_KEY = ['animals', 'taxonomy'] as const;

export function useAnimalTaxonomy() {
  return useQuery({
    queryKey: TAXONOMY_KEY,
    queryFn: animalTaxonomyService.getTaxonomy,
    staleTime: 1000 * 60 * 30,
  });
}
