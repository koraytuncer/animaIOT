import { http } from '@/core/api/http';
import type { AdminDevice, DeviceDetail } from '../types/deviceTypes';
import type { DeviceIssuedCredential } from '../components/BulkDeviceCredentialsDialog';
import type {
  DeviceConfigInput,
  DeviceCreateInput,
  DeviceBulkCreateInput,
  DeviceUpdateInput,
  FirmwareUpdateInput,
  BulkDeviceConfigInput,
} from '../schemas/deviceSchema';

export interface BulkCreateDevicesResult {
  devices: AdminDevice[];
  issuedCredentials: DeviceIssuedCredential[];
  /** @deprecated issuedCredentials kullanın */
  issuedSecrets?: { deviceCode: string; deviceSecret: string }[];
}

export interface AdminDeviceCreateResult extends AdminDevice {
  deviceSecret?: string;
  pairingCode?: string;
}

export const devicesService = {
  getAll: async (signal?: AbortSignal): Promise<AdminDevice[]> => {
    const { data } = await http.get<AdminDevice[]>('/admin/devices', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<DeviceDetail> => {
    const { data } = await http.get<DeviceDetail>(`/admin/devices/${id}`, { signal });
    return data;
  },

  create: async (input: DeviceCreateInput): Promise<AdminDeviceCreateResult> => {
    const { data } = await http.post<AdminDeviceCreateResult>('/admin/devices', input);
    return data;
  },

  bulkCreate: async (input: DeviceBulkCreateInput): Promise<BulkCreateDevicesResult> => {
    const { data } = await http.post<BulkCreateDevicesResult>('/admin/devices/bulk', input);
    return data;
  },

  update: async (id: string, input: DeviceUpdateInput): Promise<AdminDevice> => {
    const { data } = await http.put<AdminDevice>(`/admin/devices/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/devices/${id}`);
  },

  bulkRemove: async (deviceIds: string[]): Promise<{ deletedCount: number; failedIds: string[] }> => {
    const { data } = await http.delete<{ deletedCount: number; failedIds: string[] }>(
      '/admin/devices/bulk',
      { data: { deviceIds } },
    );
    return data;
  },

  updateConfig: async (id: string, input: DeviceConfigInput): Promise<AdminDevice> => {
    const { data } = await http.put<AdminDevice>(`/admin/devices/${id}/config`, input);
    return data;
  },

  updateFirmware: async (id: string, input: FirmwareUpdateInput): Promise<AdminDevice> => {
    const { data } = await http.post<AdminDevice>(`/admin/devices/${id}/firmware`, input);
    return data;
  },

  unassignFromPartner: async (id: string): Promise<AdminDevice> => {
    const { data } = await http.post<AdminDevice>(`/admin/devices/${id}/unassign`, {});
    return data;
  },

  bulkUpdateConfig: async (input: BulkDeviceConfigInput): Promise<{ updated: number }> => {
    const { data } = await http.put<{ updated: number }>('/admin/devices/bulk-config', input);
    return data;
  },
};
