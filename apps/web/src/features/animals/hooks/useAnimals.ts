import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { animalsService } from '../services/animalsService';
import type { AnimalCreateValues, AnimalUpdateValues } from '../schemas/animalSchema';

export const ANIMALS_KEY = ['animals'] as const;

export function useAnimalDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...ANIMALS_KEY, 'detail', id],
    queryFn: () => animalsService.getDetail(id!),
    enabled: !!id,
    refetchInterval: 10_000,
  });
}

export function useAnimalHistory(
  id: string | undefined,
  from?: string,
  to?: string,
) {
  return useQuery({
    queryKey: [...ANIMALS_KEY, 'history', id, from ?? '', to ?? ''],
    queryFn: () => animalsService.getHistory(id!, from, to),
    enabled: !!id,
  });
}

export function animalsQueryKey(farmId?: string) {
  return [...ANIMALS_KEY, farmId ?? 'all'] as const;
}

type FarmScopedOptions = {
  enabled?: boolean;
};

export function useAnimals(farmId?: string, options?: FarmScopedOptions) {
  return useQuery({
    queryKey: animalsQueryKey(farmId),
    queryFn: ({ signal }) => animalsService.getAll(farmId, signal),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}

export function prefetchAnimals(queryClient: QueryClient, farmId: string) {
  return queryClient.prefetchQuery({
    queryKey: animalsQueryKey(farmId),
    queryFn: ({ signal }) => animalsService.getAll(farmId, signal),
  });
}

export function useCreateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AnimalCreateValues & { farmId: string }) =>
      animalsService.create(input),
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
