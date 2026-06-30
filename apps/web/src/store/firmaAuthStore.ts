import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FirmaLoginResult, FirmaProfile } from '@/features/firma-auth/types/firmaTypes';

interface FirmaAuthState {
  token: string | null;
  refreshToken: string | null;
  firma: FirmaProfile | null;
  setSession: (result: FirmaLoginResult) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setFirma: (firma: FirmaProfile) => void;
  clear: () => void;
}

/** Firma oturumu — bireysel kullanıcıdan (heyeio-auth) tamamen ayrı. */
export const useFirmaAuthStore = create<FirmaAuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      firma: null,
      setSession: (result) =>
        set({ token: result.access_token, refreshToken: result.refresh_token, firma: result.firma }),
      setTokens: (accessToken, refreshToken) => set({ token: accessToken, refreshToken }),
      setFirma: (firma) => set({ firma }),
      clear: () => set({ token: null, refreshToken: null, firma: null }),
    }),
    { name: 'heyeio-firma-auth' },
  ),
);

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'heyeio-firma-auth') {
      void useFirmaAuthStore.persist.rehydrate();
    }
  });
}
