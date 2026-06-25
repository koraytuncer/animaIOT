import { http } from '@/core/api/http';
import type { UnassignReason } from '@repo/types';
import type { AdminDevice, DeviceDetail } from '../types/deviceTypes';
import type {
  DeviceConfigInput,
  DeviceCreateInput,
  DeviceUpdateInput,
  FirmwareUpdateInput,
} from '../schemas/deviceSchema';

export const devicesService = {
  getAll: async (signal?: AbortSignal): Promise<AdminDevice[]> => {
    const { data } = await http.get<AdminDevice[]>('/admin/devices', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<DeviceDetail> => {
    const { data } = await http.get<DeviceDetail>(`/admin/devices/${id}`, { signal });
    return data;
  },

  create: async (input: DeviceCreateInput): Promise<AdminDevice> => {
    const { data } = await http.post<AdminDevice>('/admin/devices', input);
    return data;
  },

  update: async (id: string, input: DeviceUpdateInput): Promise<AdminDevice> => {
    const { data } = await http.put<AdminDevice>(`/admin/devices/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/devices/${id}`);
  },

  updateConfig: async (id: string, input: DeviceConfigInput): Promise<AdminDevice> => {
    const { data } = await http.put<AdminDevice>(`/admin/devices/${id}/config`, input);
    return data;
  },

  updateFirmware: async (id: string, input: FirmwareUpdateInput): Promise<AdminDevice> => {
    const { data } = await http.post<AdminDevice>(`/admin/devices/${id}/firmware`, input);
    return data;
  },

  unassignFromFirm: async (id: string, reason: UnassignReason): Promise<AdminDevice> => {
    const { data } = await http.post<AdminDevice>(`/admin/devices/${id}/unassign`, { reason });
    return data;
  },
};
