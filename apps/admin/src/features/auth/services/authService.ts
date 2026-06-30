import { toast } from 'sonner';
import { AccountType } from '@repo/types';
import { http } from '@/core/api/http';
import { AdminAccessDeniedError } from '../errors';
import type { AuthResult } from '../types/authTypes';
import type { LoginInput } from '../schemas/authSchema';

export const authService = {
  login: async (input: LoginInput): Promise<AuthResult> => {
    const { data } = await http.post<AuthResult>('/auth/login', input, {
      skipSuccessToast: true,
    });

    if (data.user.accountType !== AccountType.Admin) {
      throw new AdminAccessDeniedError();
    }

    toast.success('Giriş başarılı');
    return data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await http.post('/auth/logout', { refresh_token: refreshToken }, { skipSuccessToast: true });
  },
};
