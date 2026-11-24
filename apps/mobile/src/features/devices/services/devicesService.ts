import { http } from '@/api/http';
import type { Device } from '../types/deviceTypes';
import type { DeviceClaimValues } from '../schemas/deviceSchema';

export const devicesService = {
  getAll: async (farmId?: string, signal?: AbortSignal): Promise<Device[]> => {
    const { data } = await http.get<Device[]>('/devices', {
      params: farmId ? { farmId } : undefined,
      signal,
    });
    return data;
  },

  /** Envanterdeki cihazı aktivasyon koduyla çiftliğe bağlar (düz POST /devices yalnızca admin içindir). */
  claim: async (input: DeviceClaimValues & { farmId: string }): Promise<Device> => {
    const { data } = await http.post<Device>('/devices/claim', input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/devices/${id}`);
  },
};
