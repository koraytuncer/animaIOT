import { http } from '@/core/api/http';
import type { AuthResult } from '../types/authTypes';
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
};
