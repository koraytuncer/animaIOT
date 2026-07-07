import { http } from '@/core/api/http';
import type { Device } from '../types/deviceTypes';
import type { DeviceCreateValues, DeviceUpdateValues } from '../schemas/deviceSchema';

export const devicesService = {
  getAll: async (farmId?: string, signal?: AbortSignal): Promise<Device[]> => {
    const { data } = await http.get<Device[]>('/devices', {
      params: farmId ? { farmId } : undefined,
      signal,
    });
    return data;
  },

  claim: async (input: DeviceCreateValues & { farmId: string }): Promise<Device> => {
    const { data } = await http.post<Device>('/devices/claim', input);
    return data;
  },

  update: async (id: string, input: DeviceUpdateValues): Promise<Device> => {
    const { data } = await http.put<Device>(`/devices/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/devices/${id}`);
  },
};
