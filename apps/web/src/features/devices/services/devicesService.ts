import { http } from '@/core/api/http';
import type { Device } from '../types/deviceTypes';
import type { DeviceCreateValues, DeviceUpdateValues } from '../schemas/deviceSchema';

export const devicesService = {
  getAll: async (): Promise<Device[]> => {
    const { data } = await http.get<Device[]>('/devices');
    return data;
  },

  create: async (input: DeviceCreateValues): Promise<Device> => {
    const { data } = await http.post<Device>('/devices', input);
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
