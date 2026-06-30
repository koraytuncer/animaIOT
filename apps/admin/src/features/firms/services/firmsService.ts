import { http } from '@/core/api/http';
import type {
  ApiKeyResult,
  AssignDevicesResult,
  Firma,
  FirmaDetail,
  FirmaListItem,
} from '../types/firmTypes';
import type {
  FirmConfigInput,
  FirmCreateInput,
  FirmEditInput,
  FirmSettingsInput,
} from '../schemas/firmSchema';

export const firmsService = {
  getAll: async (signal?: AbortSignal): Promise<FirmaListItem[]> => {
    const { data } = await http.get<FirmaListItem[]>('/admin/firms', { signal });
    return data;
  },

  create: async (input: FirmCreateInput): Promise<Firma> => {
    const { data } = await http.post<Firma>('/admin/firms', input);
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<FirmaDetail> => {
    const { data } = await http.get<FirmaDetail>(`/admin/firms/${id}`, { signal });
    return data;
  },

  approve: async (id: string): Promise<Firma> => {
    const { data } = await http.post<Firma>(`/admin/firms/${id}/approve`);
    return data;
  },

  update: async (id: string, input: FirmSettingsInput): Promise<Firma> => {
    const { data } = await http.put<Firma>(`/admin/firms/${id}`, input);
    return data;
  },

  updateInfo: async (id: string, input: FirmEditInput): Promise<Firma> => {
    const { data } = await http.put<Firma>(`/admin/firms/${id}/info`, input);
    return data;
  },

  updateConfigTemplate: async (id: string, input: FirmConfigInput): Promise<Firma> => {
    const { data } = await http.put<Firma>(`/admin/firms/${id}`, {
      deviceDefaults: input,
    });
    return data;
  },

  regenerateApiKey: async (id: string): Promise<ApiKeyResult> => {
    const { data } = await http.post<ApiKeyResult>(`/admin/firms/${id}/apikey`);
    return data;
  },

  assignDevices: async (id: string, deviceIds: string[]): Promise<AssignDevicesResult> => {
    const { data } = await http.post<AssignDevicesResult>(`/admin/firms/${id}/assign-devices`, {
      deviceIds,
    });
    return data;
  },
};
