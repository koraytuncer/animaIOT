import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PartnerLoginResult, PartnerProfile } from '@/features/partner-auth/types/partnerTypes';

interface PartnerAuthState {
  token: string | null;
  refreshToken: string | null;
  partner: PartnerProfile | null;
  setSession: (result: PartnerLoginResult) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setPartner: (partner: PartnerProfile) => void;
  clear: () => void;
}

/** Partner oturumu — bireysel kullanıcıdan (heyeio-auth) tamamen ayrı. */
export const usePartnerAuthStore = create<PartnerAuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      partner: null,
      setSession: (result) =>
        set({ token: result.access_token, refreshToken: result.refresh_token, partner: result.partner }),
      setTokens: (accessToken, refreshToken) => set({ token: accessToken, refreshToken }),
      setPartner: (partner) => set({ partner }),
      clear: () => set({ token: null, refreshToken: null, partner: null }),
    }),
    { name: 'heyeio-partner-auth' },
  ),
);

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'heyeio-partner-auth') {
      void usePartnerAuthStore.persist.rehydrate();
    }
  });
}
