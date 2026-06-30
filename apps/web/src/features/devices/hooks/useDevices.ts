import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';
import { assignmentsService, type CreateAssignmentInput } from '../services/assignmentsService';
import type { DeviceCreateValues, DeviceUpdateValues } from '../schemas/deviceSchema';
import { ANIMALS_KEY } from '@/features/animals/hooks/useAnimals';

export const DEVICES_KEY = ['devices'] as const;
const ACTIVE_ASSIGNMENTS_KEY = ['assignments', 'active'] as const;

export function devicesQueryKey(farmId?: string) {
  return [...DEVICES_KEY, farmId ?? 'all'] as const;
}

type FarmScopedOptions = {
  enabled?: boolean;
};

export function useDevices(farmId?: string, options?: FarmScopedOptions) {
  return useQuery({
    queryKey: devicesQueryKey(farmId),
    queryFn: ({ signal }) => devicesService.getAll(farmId, signal),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}

export function prefetchDevices(queryClient: QueryClient, farmId: string) {
  return queryClient.prefetchQuery({
    queryKey: devicesQueryKey(farmId),
    queryFn: ({ signal }) => devicesService.getAll(farmId, signal),
  });
}

export function useCreateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceCreateValues & { farmId: string }) =>
      devicesService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: DEVICES_KEY }),
  });
}

export function useUpdateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DeviceUpdateValues }) =>
      devicesService.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: DEVICES_KEY }),
  });
}

export function useDeleteDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => devicesService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: DEVICES_KEY }),
  });
}

export function useActiveAssignments() {
  return useQuery({
    queryKey: ACTIVE_ASSIGNMENTS_KEY,
    queryFn: assignmentsService.getActive,
  });
}

export function useAssignDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAssignmentInput) => assignmentsService.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY });
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: ANIMALS_KEY });
    },
  });
}

export function useEndAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assignmentsService.end(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY });
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: ANIMALS_KEY });
    },
  });
}
