import { http } from '@/core/api/http';
import type { AuthResult, AuthUser } from '../types/authTypes';
import type { LoginInput, RegisterInput } from '../schemas/authSchema';

export const authService = {
  login: async (input: LoginInput): Promise<AuthResult> => {
    const { data } = await http.post<AuthResult>('/auth/login', input);
    return data;
  },

  register: async (input: RegisterInput): Promise<AuthResult> => {
    const { data } = await http.post<AuthResult>('/auth/register', input);
    return data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await http.post('/auth/logout', { refresh_token: refreshToken });
  },

  /** Profil güncelleme — kurumsal onboarding'de şirket bilgileri için kullanılır. */
  updateProfile: async (input: Record<string, unknown>, silentSuccess = false): Promise<AuthUser> => {
    const { data } = await http.patch<AuthUser>('/auth/me', input, { silentSuccess });
    return data;
  },
};
