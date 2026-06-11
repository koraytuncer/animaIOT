import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';
import { assignmentsService, type CreateAssignmentInput } from '../services/assignmentsService';
import type { DeviceCreateValues, DeviceUpdateValues } from '../schemas/deviceSchema';

const DEVICES_KEY = ['devices'] as const;
const ACTIVE_ASSIGNMENTS_KEY = ['assignments', 'active'] as const;

export function useDevices() {
  return useQuery({
    queryKey: DEVICES_KEY,
    queryFn: devicesService.getAll,
  });
}

export function useCreateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceCreateValues) => devicesService.create(input),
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY }),
  });
}

export function useEndAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assignmentsService.end(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ACTIVE_ASSIGNMENTS_KEY }),
  });
}
