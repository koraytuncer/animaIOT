import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthResult, AuthUser } from '@/features/auth/types/authTypes';

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setSession: (result: AuthResult) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (result) => set({ token: result.access_token, user: result.user }),
      clear: () => set({ token: null, user: null }),
    }),
    { name: 'animalot-admin-auth' },
  ),
);
