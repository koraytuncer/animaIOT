import { firmaHttp } from '@/core/api/firmaHttp';
import type { FirmaLoginResult, FirmaRegisterResult } from '../types/firmaTypes';
import type { FirmaLoginInput, FirmaRegisterInput } from '../schemas/firmaAuthSchema';

export const firmaAuthService = {
  login: async (input: FirmaLoginInput): Promise<FirmaLoginResult> => {
    const { data } = await firmaHttp.post<FirmaLoginResult>('/firms/login', input);
    return data;
  },

  register: async (input: FirmaRegisterInput): Promise<FirmaRegisterResult> => {
    const { data } = await firmaHttp.post<FirmaRegisterResult>('/firms/register', input);
    return data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await firmaHttp.post('/auth/logout', { refresh_token: refreshToken });
  },
};
