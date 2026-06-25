import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FirmaLoginResult, FirmaProfile } from '@/features/firma-auth/types/firmaTypes';

interface FirmaAuthState {
  token: string | null;
  firma: FirmaProfile | null;
  setSession: (result: FirmaLoginResult) => void;
  setFirma: (firma: FirmaProfile) => void;
  clear: () => void;
}

/** Firma oturumu — bireysel kullanıcıdan (heyeio-auth) tamamen ayrı. */
export const useFirmaAuthStore = create<FirmaAuthState>()(
  persist(
    (set) => ({
      token: null,
      firma: null,
      setSession: (result) => set({ token: result.access_token, firma: result.firma }),
      setFirma: (firma) => set({ firma }),
      clear: () => set({ token: null, firma: null }),
    }),
    { name: 'heyeio-firma-auth' },
  ),
);
