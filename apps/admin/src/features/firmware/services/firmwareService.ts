import { http } from '@/core/api/http';
import type {
  CancelRolloutInput,
  CancelRolloutResult,
  CreateRolloutResult,
  FirmwareDetail,
  FirmwareRollout,
  FirmwareVersion,
  RolloutDetail,
} from '../types/firmwareTypes';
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

  upload: async (
    input: FirmwareUploadInput,
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<FirmwareVersion> => {
    const formData = new FormData();
    formData.append('version', input.version);
    formData.append('hardwareType', input.hardwareType);
    formData.append('channel', input.channel ?? 'stable');
    if (input.releaseNote) formData.append('releaseNote', input.releaseNote);
    if (input.expectedSha256) formData.append('expectedSha256', input.expectedSha256.toLowerCase());
    formData.append('file', file);
    const { data } = await http.post<FirmwareVersion>('/admin/firmware', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      // Büyük binary yavaş bağlantıda genel 15 sn sınırını aşar — yüklemede zaman aşımı uygulanmaz.
      timeout: 0,
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        onProgress(Math.round((event.loaded / event.total) * 100));
      },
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

  createRollout: async (input: FirmwareRolloutInput): Promise<CreateRolloutResult> => {
    const { data } = await http.post<CreateRolloutResult>(
      `/admin/firmware/${input.firmwareId}/rollout`,
      {
        ...input,
        // Form yerel saat (YYYY-MM-DDTHH:mm) tutar; API ISO 8601 (UTC) bekler.
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt).toISOString() : undefined,
      },
    );
    return data;
  },

  getRollouts: async (signal?: AbortSignal): Promise<FirmwareRollout[]> => {
    const { data } = await http.get<FirmwareRollout[]>('/admin/firmware/rollouts', { signal });
    return data;
  },

  getRolloutDetail: async (rolloutId: string, signal?: AbortSignal): Promise<RolloutDetail> => {
    const { data } = await http.get<RolloutDetail>(`/admin/firmware/rollouts/${rolloutId}`, { signal });
    return data;
  },

  cancelRollout: async (
    rolloutId: string,
    input: CancelRolloutInput = {},
  ): Promise<CancelRolloutResult> => {
    const { data } = await http.post<CancelRolloutResult>(
      `/admin/firmware/rollouts/${rolloutId}/cancel`,
      input,
    );
    return data;
  },
};

