import { http } from '@/core/api/http';
import type { Device } from '../types/deviceTypes';
import type { DeviceFormValues } from '../schemas/deviceSchema';

export const devicesService = {
  getAll: async (): Promise<Device[]> => {
    const { data } = await http.get<Device[]>('/devices');
    return data;
  },

  create: async (input: DeviceFormValues): Promise<Device> => {
    const { data } = await http.post<Device>('/devices', input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/devices/${id}`);
  },
};
