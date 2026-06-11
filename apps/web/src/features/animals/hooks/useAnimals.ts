import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { animalsService } from '../services/animalsService';
import type { AnimalCreateValues, AnimalUpdateValues } from '../schemas/animalSchema';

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
    mutationFn: (input: AnimalCreateValues) => animalsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ANIMALS_KEY }),
  });
}

export function useUpdateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AnimalUpdateValues }) =>
      animalsService.update(id, input),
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
