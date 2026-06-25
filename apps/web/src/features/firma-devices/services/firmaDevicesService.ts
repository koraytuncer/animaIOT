import { firmaHttp } from '@/core/api/firmaHttp';
import type { FirmaDevice, FirmaDeviceDetail } from '../types/firmaDeviceTypes';

export const firmaDevicesService = {
  getAll: async (signal?: AbortSignal): Promise<FirmaDevice[]> => {
    const { data } = await firmaHttp.get<FirmaDevice[]>('/firms/devices', { signal });
    return data;
  },

  getDetail: async (id: string): Promise<FirmaDeviceDetail> => {
    const { data } = await firmaHttp.get<FirmaDeviceDetail>(`/firms/devices/${id}`);
    return data;
  },
};
