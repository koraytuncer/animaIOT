import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { DASHBOARD_KEY } from '@/features/dashboard/hooks/useDashboard';
import { animalsService } from '../services/animalsService';
import type { Animal } from '../types/animalTypes';
import type { AnimalCreateValues, AnimalUpdateValues } from '../schemas/animalSchema';

export const ANIMALS_KEY = ['animals'] as const;

export function animalDetailQueryKey(id: string) {
  return [...ANIMALS_KEY, 'detail', id] as const;
}

export function useAnimalDetail(id: string | undefined) {
  return useQuery({
    queryKey: animalDetailQueryKey(id ?? ''),
    queryFn: () => animalsService.getDetail(id!),
    enabled: !!id,
    // Hayvan + atama nadiren değişir; canlı telemetri SSE ile gelir (10sn poll gerekmez).
    staleTime: 5 * 60_000,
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
    onSuccess: (created, variables) => {
      qc.setQueryData<Animal[]>(animalsQueryKey(variables.farmId), (prev) =>
        prev ? [...prev, created] : [created],
      );
      void qc.invalidateQueries({ queryKey: animalsQueryKey(variables.farmId) });
      // Dashboard hayvan sayıları 30 sn beklemeden güncellensin.
      void qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useUpdateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AnimalUpdateValues }) =>
      animalsService.update(id, input),
    onSuccess: (updated) => {
      const farmKey = animalsQueryKey(
        typeof updated.farmId === 'string' ? updated.farmId : String(updated.farmId),
      );
      qc.setQueryData<Animal[]>(farmKey, (prev) =>
        prev?.map((animal) => (animal._id === updated._id ? updated : animal)),
      );
      void qc.invalidateQueries({ queryKey: ANIMALS_KEY });
      // Dashboard hayvan sayıları 30 sn beklemeden güncellensin.
      void qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useDeleteAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; farmId: string }) => animalsService.remove(id),
    onSuccess: (_data, { id, farmId }) => {
      const listKey = animalsQueryKey(farmId);
      qc.setQueryData<Animal[]>(listKey, (prev) =>
        prev ? prev.filter((animal) => animal._id !== id) : [],
      );
      void qc.invalidateQueries({ queryKey: listKey });
      // Dashboard hayvan sayıları 30 sn beklemeden güncellensin.
      void qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}
