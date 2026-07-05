import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { animalsService } from '../services/animalsService';

export const ANIMALS_KEY = ['animals'] as const;

export function animalsQueryKey(farmId?: string) {
  return [...ANIMALS_KEY, farmId ?? 'all'] as const;
}

export function useAnimals(farmId?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: animalsQueryKey(farmId),
    queryFn: ({ signal }) => animalsService.getAll(farmId, signal),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}

export function useDeleteAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => animalsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ANIMALS_KEY }),
  });
}

export function useAnimalDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...ANIMALS_KEY, 'detail', id],
    queryFn: () => animalsService.getDetail(id!),
    enabled: !!id,
    refetchInterval: 10_000,
  });
}
