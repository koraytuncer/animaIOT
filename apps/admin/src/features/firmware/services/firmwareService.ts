import { http } from '@/core/api/http';
import type { FirmwareVersion, FirmwareDetail, FirmwareRollout, RolloutDetail } from '../types/firmwareTypes';
import type { FirmwareUploadInput, FirmwareRolloutInput } from '../schemas/firmwareSchema';

export const firmwareService = {
  getAll: async (signal?: AbortSignal): Promise<FirmwareVersion[]> => {
    const { data } = await http.get<FirmwareVersion[]>('/admin/firmware', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<FirmwareDetail> => {
    const { data } = await http.get<FirmwareDetail>(`/admin/firmware/${id}`, { signal });
    return data;
  },

  upload: async (input: FirmwareUploadInput, file: File): Promise<FirmwareVersion> => {
    const formData = new FormData();
    formData.append('version', input.version);
    formData.append('hardwareType', input.hardwareType);
    formData.append('channel', input.channel ?? 'stable');
    if (input.releaseNote) formData.append('releaseNote', input.releaseNote);
    formData.append('file', file);
    const { data } = await http.post<FirmwareVersion>('/admin/firmware', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/firmware/${id}`);
  },

  download: async (id: string): Promise<Blob> => {
    const { data } = await http.get<Blob>(`/admin/firmware/${id}/download`, {
      responseType: 'blob',
    });
    return data;
  },

  createRollout: async (input: FirmwareRolloutInput): Promise<{ rollout: FirmwareRollout; targeted: number; eligible: number; skipped: number }> => {
    const { data } = await http.post(`/admin/firmware/${input.firmwareId}/rollout`, input);
    return data as { rollout: FirmwareRollout; targeted: number; eligible: number; skipped: number };
  },

  getRollouts: async (signal?: AbortSignal): Promise<FirmwareRollout[]> => {
    const { data } = await http.get<FirmwareRollout[]>('/admin/firmware/rollouts', { signal });
    return data;
  },

  getRolloutDetail: async (rolloutId: string, signal?: AbortSignal): Promise<RolloutDetail> => {
    const { data } = await http.get<RolloutDetail>(`/admin/firmware/rollouts/${rolloutId}`, { signal });
    return data;
  },

  cancelRollout: async (rolloutId: string): Promise<void> => {
    await http.post(`/admin/firmware/rollouts/${rolloutId}/cancel`, {});
  },
};

