import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthResult, AuthUser } from '@/features/auth/types/authTypes';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  setSession: (result: AuthResult) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      user: null,
      setSession: (result) =>
        set({ token: result.access_token, refreshToken: result.refresh_token, user: result.user }),
      setTokens: (accessToken, refreshToken) => set({ token: accessToken, refreshToken }),
      clear: () => set({ token: null, refreshToken: null, user: null }),
    }),
    { name: 'heyeio-admin-auth' },
  ),
);

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'heyeio-admin-auth') {
      void useAuthStore.persist.rehydrate();
    }
  });
}
