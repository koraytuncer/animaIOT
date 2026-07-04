import { useQuery } from '@tanstack/react-query';
import { partnerDevicesService } from '../services/partnerDevicesService';

export const PARTNER_DEVICES_KEY = ['partner', 'devices'] as const;

export function usePartnerDevices() {
  return useQuery({
    queryKey: PARTNER_DEVICES_KEY,
    queryFn: ({ signal }) => partnerDevicesService.getAll(signal),
    refetchInterval: 10_000,
  });
}

export function usePartnerDeviceDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...PARTNER_DEVICES_KEY, 'detail', id],
    queryFn: () => partnerDevicesService.getDetail(id!),
    enabled: !!id,
    refetchInterval: 10_000,
  });
}
