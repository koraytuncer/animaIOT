import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { farmsService } from '../services/farmsService';
import type { Farm } from '../types/farmTypes';
import type { FarmFormValues } from '../schemas/farmSchema';

const FARMS_KEY = ['farms'] as const;

export function useFarms(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: FARMS_KEY,
    queryFn: ({ signal }) => farmsService.getAll(signal),
    staleTime: Infinity,
    enabled: options?.enabled ?? true,
  });
}

export function useCreateFarm(options?: { silentSuccess?: boolean }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FarmFormValues) => farmsService.create(input, options?.silentSuccess),
    onSuccess: (farm) => {
      // Cache'i invalidate + asenkron refetch beklemek yerine anında güncelle —
      // aksi halde onboarding sonrası dashboard'a yönlenince guard henüz
      // yenilenmemiş (boş) listeyi görüp kullanıcıyı tekrar onboarding'e atar.
      qc.setQueryData<Farm[]>(FARMS_KEY, (prev) => (prev ? [...prev, farm] : [farm]));
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useUpdateFarm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: FarmFormValues }) =>
      farmsService.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: FARMS_KEY }),
  });
}

export function useDeleteFarm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => farmsService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: FARMS_KEY });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
