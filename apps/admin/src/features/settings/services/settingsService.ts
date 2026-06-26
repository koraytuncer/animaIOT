import { http } from '@/core/api/http';
import type { SystemSettings, SmtpSettings } from '../types/settingsTypes';
import type { SystemSettingsInput, SmtpSettingsInput } from '../schemas/settingsSchema';

export const settingsService = {
  getSettings: async (signal?: AbortSignal): Promise<SystemSettings> => {
    const { data } = await http.get<SystemSettings>('/admin/settings', { signal });
    return data;
  },

  updateSettings: async (input: SystemSettingsInput): Promise<SystemSettings> => {
    const { data } = await http.put<SystemSettings>('/admin/settings', input);
    return data;
  },

  getSmtp: async (signal?: AbortSignal): Promise<SmtpSettings> => {
    const { data } = await http.get<SmtpSettings>('/admin/settings/smtp', { signal });
    return data;
  },

  updateSmtp: async (input: SmtpSettingsInput): Promise<SmtpSettings> => {
    const { data } = await http.put<SmtpSettings>('/admin/settings/smtp', input);
    return data;
  },

  testSmtp: async (): Promise<void> => {
    await http.post('/admin/settings/smtp/test');
  },
};
