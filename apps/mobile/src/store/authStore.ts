import { createAuthStore, createPersistHydratedHook } from '@repo/http';
import type { AuthUserProfile } from '@repo/types';
import { authStorage } from './authStorage';

interface LegacyAuthState {
  token?: string | null;
  refreshToken?: string | null;
  user?: AuthUserProfile | null;
}

/**
 * Mobil auth store'u — web/admin ile aynı fabrikadan (`@repo/http`) üretilir; tek fark
 * token'ların da kalıcı olmasıdır (SecureStore), çünkü native'de httpOnly cookie modeli yoktur.
 */
export const useAuthStore = createAuthStore<AuthUserProfile>({
  name: 'animaiot-auth',
  persistTokens: true,
  storage: authStorage,
  version: 2,
  // v2 öncesi alan adları: token / user. Oturum korunarak yeni biçime çevrilir.
  migrate: (persisted) => {
    const legacy = (persisted ?? {}) as LegacyAuthState;
    return {
      accessToken: legacy.token ?? null,
      refreshToken: legacy.refreshToken ?? null,
      profile: legacy.user ?? null,
    };
  },
});

/** Kalıcı oturum depodan okunduktan sonra true olur — guard'lar bundan önce yönlendirme yapmaz. */
export const useAuthHydrated = createPersistHydratedHook(useAuthStore);
