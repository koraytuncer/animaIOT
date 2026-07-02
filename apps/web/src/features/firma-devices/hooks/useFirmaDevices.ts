import { useQuery } from '@tanstack/react-query';
import { firmaDevicesService } from '../services/firmaDevicesService';

export const FIRMA_DEVICES_KEY = ['firma', 'devices'] as const;

export function useFirmaDevices() {
  return useQuery({
    queryKey: FIRMA_DEVICES_KEY,
    queryFn: ({ signal }) => firmaDevicesService.getAll(signal),
    refetchInterval: 10_000,
  });
}

export function useFirmaDeviceDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...FIRMA_DEVICES_KEY, 'detail', id],
    queryFn: () => firmaDevicesService.getDetail(id!),
    enabled: !!id,
    refetchInterval: 10_000,
  });
}
