import { http } from '@/api/http';
import type { DashboardSummary } from '../types/dashboardTypes';

export const dashboardService = {
  getSummary: async (farmId?: string): Promise<DashboardSummary> => {
    const { data } = await http.get<DashboardSummary>('/dashboard/summary', {
      params: farmId ? { farmId } : undefined,
    });
    return data;
  },
};
