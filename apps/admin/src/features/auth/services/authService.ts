import { AccountType, type AuthResult } from '@repo/types';
import { adminSession } from '@/core/api/session';
import { AdminAccessDeniedError } from '../errors';
import type { LoginInput } from '../schemas/authSchema';

const { authApi } = adminSession;

export const authService = {
  ...authApi,

  login: async (input: LoginInput): Promise<AuthResult> => {
    const result = await authApi.login(input);

    if (result.user.accountType !== AccountType.Admin) {
      // Yönetici olmayan hesap için açılan cookie oturumu hemen kapatılır.
      await authApi.logout().catch(() => undefined);
      throw new AdminAccessDeniedError();
    }

    return result;
  },
};
