import { firmaHttp } from '@/core/api/firmaHttp';
import type { FirmaProfile } from '@/features/firma-auth/types/firmaTypes';
import type { FirmaSettingsInput } from '../schemas/firmaSettingsSchema';

export const firmaSettingsService = {
  getMe: async (): Promise<FirmaProfile> => {
    const { data } = await firmaHttp.get<FirmaProfile>('/firms/me');
    return data;
  },

  update: async (input: FirmaSettingsInput): Promise<FirmaProfile> => {
    const { data } = await firmaHttp.put<FirmaProfile>('/firms/me/settings', input);
    return data;
  },
};
