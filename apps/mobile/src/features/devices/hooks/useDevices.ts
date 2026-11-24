import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';
import { assignmentsService, type CreateAssignmentInput } from '../services/assignmentsService';
import type { DeviceClaimValues } from '../schemas/deviceSchema';
import { ANIMALS_KEY } from '@/features/animals/hooks/useAnimals';

export const DEVICES_KEY = ['devices'] as const;
const ACTIVE_ASSIGNMENTS_KEY = ['assignments', 'active'] as const;
const DASHBOARD_KEY = ['dashboard'] as const;

export function devicesQueryKey(farmId?: string) {
  return [...DEVICES_KEY, farmId ?? 'all'] as const;
}

export function useDevices(farmId?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: devicesQueryKey(farmId),
    queryFn: ({ signal }) => devicesService.getAll(farmId, signal),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}

/** Cihaz/atama mutasyonları dashboard sayaçlarını da bayatlatır. */
function invalidateDevices(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: DEVICES_KEY });
  qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
}

function invalidateAssignments(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY });
  qc.invalidateQueries({ queryKey: ANIMALS_KEY });
  invalidateDevices(qc);
}

export function useClaimDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceClaimValues & { farmId: string }) => devicesService.claim(input),
    onSuccess: () => invalidateDevices(qc),
  });
}

export function useDeleteDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => devicesService.remove(id),
    onSuccess: () => invalidateDevices(qc),
  });
}

export function useActiveAssignments(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ACTIVE_ASSIGNMENTS_KEY,
    queryFn: ({ signal }) => assignmentsService.getActive(signal),
    enabled: options?.enabled ?? true,
  });
}

export function useAssignDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAssignmentInput) => assignmentsService.create(input),
    onSuccess: () => invalidateAssignments(qc),
  });
}

export function useEndAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assignmentsService.end(id),
    onSuccess: () => invalidateAssignments(qc),
  });
}
