import { http } from '@/core/api/http';
import type { AuthResult } from '../types/authTypes';
import type { LoginInput } from '../schemas/authSchema';

export const authService = {
  login: async (input: LoginInput): Promise<AuthResult> => {
    const { data } = await http.post<AuthResult>('/auth/login', input);
    return data;
  },
};
