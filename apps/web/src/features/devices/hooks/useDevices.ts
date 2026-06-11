import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';
import { assignmentsService, type CreateAssignmentInput } from '../services/assignmentsService';
import type { DeviceFormValues } from '../schemas/deviceSchema';

const DEVICES_KEY = ['devices'] as const;

export function useDevices() {
  return useQuery({
    queryKey: DEVICES_KEY,
    queryFn: devicesService.getAll,
  });
}

export function useCreateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceFormValues) => devicesService.create(input),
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

export function useAssignDevice() {
  return useMutation({
    mutationFn: (input: CreateAssignmentInput) => assignmentsService.create(input),
  });
}
