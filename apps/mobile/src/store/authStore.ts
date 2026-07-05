import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AuthResult, AuthUser } from '@/features/auth/types/authTypes';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  hasHydrated: boolean;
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
      hasHydrated: false,
      setSession: (result) =>
        set({ token: result.access_token, refreshToken: result.refresh_token, user: result.user }),
      setTokens: (accessToken, refreshToken) => set({ token: accessToken, refreshToken }),
      clear: () => set({ token: null, refreshToken: null, user: null }),
    }),
    {
      name: 'heyeio-auth',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);
