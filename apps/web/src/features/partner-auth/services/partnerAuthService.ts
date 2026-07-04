import { partnerHttp } from '@/core/api/partnerHttp';
import type { PartnerLoginResult } from '../types/partnerTypes';
import type { PartnerLoginInput } from '../schemas/partnerAuthSchema';

export const partnerAuthService = {
  login: async (input: PartnerLoginInput): Promise<PartnerLoginResult> => {
    const { data } = await partnerHttp.post<PartnerLoginResult>('/partners/login', input);
    return data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await partnerHttp.post('/auth/logout', { refresh_token: refreshToken });
  },
};
