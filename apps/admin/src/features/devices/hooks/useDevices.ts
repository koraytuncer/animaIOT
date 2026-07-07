import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';
import type {
  DeviceCreateInput,
  DeviceBulkCreateInput,
  DeviceUpdateInput,
  BulkDeviceConfigInput,
} from '../schemas/deviceSchema';
import { FIRMS_KEY, partnerDetailKey } from '@/features/partners/hooks/usePartners';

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
    // Partner envanteri: ne partnere atanmış ne de çiftçi tarafından claim edilmiş olmalı.
    data: (query.data ?? []).filter((d) => !d.assignedToPartnerId && !d.farmId),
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
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
  });
}

export function useBulkCreateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeviceBulkCreateInput) => devicesService.bulkCreate(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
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
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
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

export function useBulkDeleteDevices() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (deviceIds: string[]) => devicesService.bulkRemove(deviceIds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
  });
}

export function useUnassignDeviceFromPartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; partnerId: string }) =>
      devicesService.unassignFromPartner(id),
    onSuccess: (_data, { id, partnerId }) => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: deviceDetailKey(id) });
      qc.invalidateQueries({ queryKey: partnerDetailKey(partnerId) });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
  });
}

export function useBulkUpdateDeviceConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BulkDeviceConfigInput) => devicesService.bulkUpdateConfig(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEVICES_KEY });
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
    },
  });
}
