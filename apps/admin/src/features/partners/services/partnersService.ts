import { http } from '@/core/api/http';
import type {
  ApiKeyResult,
  AssignDevicesResult,
  Partner,
  PartnerDetail,
  PartnerListItem,
} from '../types/partnerTypes';
import type {
  PartnerConfigInput,
  PartnerCreateInput,
  PartnerEditInput,
  PartnerSettingsInput,
} from '../schemas/partnerSchema';

export const partnersService = {
  getAll: async (signal?: AbortSignal): Promise<PartnerListItem[]> => {
    const { data } = await http.get<PartnerListItem[]>('/admin/partners', { signal });
    return data;
  },

  create: async (input: PartnerCreateInput): Promise<Partner> => {
    const { data } = await http.post<Partner>('/admin/partners', input);
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<PartnerDetail> => {
    const { data } = await http.get<PartnerDetail>(`/admin/partners/${id}`, { signal });
    return data;
  },

  approve: async (id: string): Promise<Partner> => {
    const { data } = await http.post<Partner>(`/admin/partners/${id}/approve`);
    return data;
  },

  update: async (id: string, input: PartnerSettingsInput): Promise<Partner> => {
    const { data } = await http.put<Partner>(`/admin/partners/${id}`, input);
    return data;
  },

  updateInfo: async (id: string, input: PartnerEditInput): Promise<Partner> => {
    const { data } = await http.put<Partner>(`/admin/partners/${id}/info`, input);
    return data;
  },

  updateConfigTemplate: async (id: string, input: PartnerConfigInput): Promise<Partner> => {
    const { data } = await http.put<Partner>(`/admin/partners/${id}`, {
      deviceDefaults: input,
    });
    return data;
  },

  regenerateApiKey: async (id: string): Promise<ApiKeyResult> => {
    const { data } = await http.post<ApiKeyResult>(`/admin/partners/${id}/apikey`);
    return data;
  },

  assignDevices: async (id: string, deviceIds: string[]): Promise<AssignDevicesResult> => {
    const { data } = await http.post<AssignDevicesResult>(`/admin/partners/${id}/assign-devices`, {
      deviceIds,
    });
    return data;
  },
};
