import { partnerHttp } from '@/core/api/partnerHttp';
import type { PartnerDevice, PartnerDeviceDetail } from '../types/partnerDeviceTypes';

export const partnerDevicesService = {
  getAll: async (signal?: AbortSignal): Promise<PartnerDevice[]> => {
    const { data } = await partnerHttp.get<PartnerDevice[]>('/partners/devices', { signal });
    return data;
  },

  getDetail: async (id: string): Promise<PartnerDeviceDetail> => {
    const { data } = await partnerHttp.get<PartnerDeviceDetail>(`/partners/devices/${id}`);
    return data;
  },
};
