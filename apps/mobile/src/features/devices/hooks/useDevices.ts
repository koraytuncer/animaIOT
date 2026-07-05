import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { devicesService } from '../services/devicesService';

export function devicesQueryKey(farmId?: string) {
  return ['devices', farmId ?? 'all'] as const;
}

export function useDevices(farmId?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: devicesQueryKey(farmId),
    queryFn: ({ signal }) => devicesService.getAll(farmId, signal),
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}
