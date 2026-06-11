import { http } from '@/core/api/http';
import type { Telemetry } from '../types/telemetryTypes';

export const telemetryService = {
  getLatest: async (animalId: string): Promise<Telemetry | null> => {
    const { data } = await http.get<Telemetry | null>(`/telemetry/latest/${animalId}`);
    return data;
  },

  getHistory: async (animalId: string): Promise<Telemetry[]> => {
    const { data } = await http.get<Telemetry[]>(`/telemetry/history/${animalId}`);
    return data;
  },
};
