import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { animalsService } from '../services/animalsService';
import type { AnimalFormValues } from '../schemas/animalSchema';

const ANIMALS_KEY = ['animals'] as const;

export function useAnimals(farmId?: string) {
  return useQuery({
    queryKey: [...ANIMALS_KEY, farmId ?? 'all'],
    queryFn: () => animalsService.getAll(farmId),
  });
}

export function useCreateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AnimalFormValues) => animalsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ANIMALS_KEY }),
  });
}

export function useDeleteAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => animalsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ANIMALS_KEY }),
  });
}
