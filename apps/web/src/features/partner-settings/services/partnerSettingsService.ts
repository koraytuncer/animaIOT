import { partnerHttp } from '@/core/api/partnerHttp';
import type { PartnerProfile } from '@/features/partner-auth/types/partnerTypes';
import type { PartnerSettingsInput } from '../schemas/partnerSettingsSchema';

export const partnerSettingsService = {
  getMe: async (): Promise<PartnerProfile> => {
    const { data } = await partnerHttp.get<PartnerProfile>('/partners/me');
    return data;
  },

  update: async (input: PartnerSettingsInput, silentSuccess = false): Promise<PartnerProfile> => {
    const { data } = await partnerHttp.put<PartnerProfile>('/partners/me/settings', input, {
      silentSuccess,
    });
    return data;
  },
};
