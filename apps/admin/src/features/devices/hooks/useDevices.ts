import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UnassignReason } from '@repo/types';
import { devicesService } from '../services/devicesService';
import type {
  DeviceConfigInput,
  DeviceCreateInput,
  DeviceUpdateInput,
  FirmwareUpdateInput,
} from '../schemas/deviceSchema';
import { FIRMS_KEY, firmDetailKey } from '@/features/firms/hooks/useFirms';

export const DEVICES_KEY = ['admin', 'devices'] as const;

export function deviceDetailKey(id: string) {
  return [...DEVICES_KEY, id] as const;
}

export function useDevices() {
  return useQuery({
    queryKey: DEVICES_KEY,
    queryFn: ({ signal }) => devicesService.getAll(signal),
  });
}

export function useUnassignedDevices() {
  const query = useDevices();
  return {
    ...query,
    data: (query.data ?? []).filter((d) => !d.assignedToFirmId),
  };
}

export function useDeviceDetail(id: string) {
  return useQuery({
    queryKey: deviceDetailKey(id),
    queryFn: ({ signal }) => devicesService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceCreateInput) => devicesService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: DEVICES_KEY }),
  });
}

export function useUpdateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DeviceUpdateInput }) =>
      devicesService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: deviceDetailKey(id) });
    },
  });
}

export function useDeleteDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => devicesService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
  });
}

export function useUpdateDeviceConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DeviceConfigInput }) =>
      devicesService.updateConfig(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: deviceDetailKey(id) });
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
    },
  });
}

export function useUpdateDeviceFirmware() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: FirmwareUpdateInput }) =>
      devicesService.updateFirmware(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: deviceDetailKey(id) });
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
    },
  });
}

export function useUnassignDeviceFromFirm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason, firmId }: { id: string; reason: UnassignReason; firmId: string }) =>
      devicesService.unassignFromFirm(id, reason),
    onSuccess: (_data, { id, firmId }) => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: firmDetailKey(firmId) });
      qc.invalidateQueries({ queryKey: deviceDetailKey(id) });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
  });
}
