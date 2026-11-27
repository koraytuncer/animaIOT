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
const DASHBOARD_KEY = ['dashboard'] as const;

/** Canlı akış (SSE) kurulamadığında detay ekranındaki yedek yenileme aralığı. */
const DETAIL_POLL_MS = 10_000;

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

/**
 * Hayvan detayı + son telemetri. `polling` yalnızca ekran odaktayken ve canlı akış
 * kurulamadığında true verilir (`useLiveAnimalDetail`) — sekmeler monte kaldığı için aksi
 * halde ekran terk edildikten sonra da istek atılır.
 */
export function useAnimalDetail(id: string | undefined, options?: { polling?: boolean }) {
  return useQuery({
    queryKey: [...ANIMALS_KEY, 'detail', id],
    queryFn: ({ signal }) => animalsService.getDetail(id!, signal),
    enabled: !!id,
    refetchInterval: options?.polling ? DETAIL_POLL_MS : false,
  });
}

export function useAnimalHistory(id: string | undefined, from?: string, to?: string) {
  return useQuery({
    queryKey: [...ANIMALS_KEY, 'history', id, from ?? '', to ?? ''],
    queryFn: ({ signal }) => animalsService.getHistory(id!, from, to, signal),
    enabled: !!id,
  });
}

/** Hayvan mutasyonları dashboard sayaçlarını da bayatlatır. */
function invalidateAnimals(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: ANIMALS_KEY });
  qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
}

export function useCreateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AnimalCreateValues & { farmId: string }) => animalsService.create(input),
    onSuccess: () => invalidateAnimals(qc),
  });
}

export function useUpdateAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: AnimalUpdateValues }) =>
      animalsService.update(id, input),
    onSuccess: () => invalidateAnimals(qc),
  });
}

export function useDeleteAnimal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => animalsService.remove(id),
    onSuccess: () => invalidateAnimals(qc),
  });
}
