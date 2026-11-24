import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboardService';

export const DASHBOARD_KEY = ['dashboard', 'summary'] as const;

export function useDashboardSummary(farmId?: string, enabled = true) {
  return useQuery({
    queryKey: [...DASHBOARD_KEY, farmId ?? 'all'],
    queryFn: () => dashboardService.getSummary(farmId),
    enabled,
    // Cihaz online sayısı / sağlık dağılımı canlı kalsın — özet periyodik yenilenir.
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
}
