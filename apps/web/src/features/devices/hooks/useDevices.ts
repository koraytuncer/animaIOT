import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';
import { assignmentsService, type CreateAssignmentInput } from '../services/assignmentsService';
import type { Device } from '../types/deviceTypes';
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

export function useClaimDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceCreateValues & { farmId: string }) =>
      devicesService.claim(input),
    onSuccess: (claimed, variables) => {
      qc.setQueryData<Device[]>(devicesQueryKey(variables.farmId), (prev) =>
        prev ? [...prev, claimed] : [claimed],
      );
      void qc.invalidateQueries({ queryKey: devicesQueryKey(variables.farmId) });
    },
  });
}

export function useUpdateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DeviceUpdateValues }) =>
      devicesService.update(id, input),
    onSuccess: (updated) => {
      const farmKey = devicesQueryKey(
        typeof updated.farmId === 'string' ? updated.farmId : String(updated.farmId),
      );
      qc.setQueryData<Device[]>(farmKey, (prev) =>
        prev?.map((device) => (device._id === updated._id ? updated : device)),
      );
      void qc.invalidateQueries({ queryKey: DEVICES_KEY });
    },
  });
}

export function useDeleteDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; farmId: string }) => devicesService.remove(id),
    onSuccess: (_data, { id, farmId }) => {
      const listKey = devicesQueryKey(farmId);
      qc.setQueryData<Device[]>(listKey, (prev) =>
        prev ? prev.filter((device) => device._id !== id) : [],
      );
      void qc.invalidateQueries({ queryKey: listKey });
    },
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
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY });
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: ANIMALS_KEY });
      void qc.invalidateQueries({
        queryKey: [...ANIMALS_KEY, 'detail', variables.animalId],
      });
    },
  });
}

export function useEndAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ assignmentId }: { assignmentId: string; animalId?: string }) =>
      assignmentsService.end(assignmentId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY });
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: ANIMALS_KEY });
      if (variables.animalId) {
        void qc.invalidateQueries({
          queryKey: [...ANIMALS_KEY, 'detail', variables.animalId],
        });
      }
    },
  });
}
