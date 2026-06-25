import { http } from '@/core/api/http';
import type { AuthUser } from '@/features/auth/types/authTypes';
import type { AccountInput } from '../schemas/accountSchema';

export const accountService = {
  getProfile: async (): Promise<AuthUser & { phone?: string }> => {
    const { data } = await http.get<AuthUser & { phone?: string }>('/auth/me');
    return data;
  },

  updateProfile: async (input: AccountInput): Promise<AuthUser & { phone?: string }> => {
    const { data } = await http.patch<AuthUser & { phone?: string }>('/auth/me', input);
    return data;
  },
};
