import { http } from '@/api/http';
import type { Device } from '../types/deviceTypes';

export const devicesService = {
  getAll: async (farmId?: string, signal?: AbortSignal): Promise<Device[]> => {
    const { data } = await http.get<Device[]>('/devices', {
      params: farmId ? { farmId } : undefined,
      signal,
    });
    return data;
  },
};
