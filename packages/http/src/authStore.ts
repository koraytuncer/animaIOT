import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

/** Giriş/yenileme yanıtından store'a yazılan oturum. */
export interface SessionInput<TProfile> {
  accessToken: string;
  /** Yalnızca gövde akışında (native) gelir; cookie modunda yoktur. */
  refreshToken?: string | null;
  profile: TProfile;
}

export interface AuthSessionState<TProfile> {
  accessToken: string | null;
  /** Yalnızca `persistTokens: true` (native) iken kullanılır; web'de her zaman null. */
  refreshToken: string | null;
  profile: TProfile | null;
  setSession: (session: SessionInput<TProfile>) => void;
  setAccessToken: (accessToken: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setProfile: (profile: TProfile) => void;
  clear: () => void;
}

export interface CreateAuthStoreOptions {
  /** Kalıcı depo anahtarı (ör. `animaiot-auth`). */
  name: string;
  /**
   * true: token'lar da kalıcı depoya yazılır — yalnızca güvenli depo (SecureStore) verilen
   * native istemciler için. false (varsayılan): yalnızca profil kalıcıdır; access token bellekte,
   * refresh token httpOnly cookie'de yaşar (tarayıcı).
   */
  persistTokens?: boolean;
  /** Kalıcı depo. Verilmezse zustand varsayılanı (tarayıcıda localStorage) kullanılır. */
  storage?: StateStorage;
  /** Kalıcı kayıt sürümü — biçim değişince artırılır. */
  version?: number;
  /**
   * Eski sürüm kaydını yeni biçime çevirir. Verilmezse eski kayıt atılır (oturum kapanır) —
   * tarayıcıda bu, eskiden localStorage'da duran token'ların silinmesini de sağlar.
   */
  migrate?: (persisted: unknown, version: number) => PersistedAuth<unknown>;
}

/** Kalıcı depoya yazılan alanlar. */
export interface PersistedAuth<TProfile> {
  accessToken?: string | null;
  refreshToken?: string | null;
  profile: TProfile | null;
}

/**
 * Tüm oturum türleri (bireysel, partner, admin, mobil) için tek biçimli auth store üretir.
 * Alan adları her yerde aynıdır: `accessToken`, `refreshToken`, `profile`.
 */
export function createAuthStore<TProfile>({
  name,
  persistTokens = false,
  storage,
  version = 2,
  migrate = () => ({ profile: null }),
}: CreateAuthStoreOptions) {
  return create<AuthSessionState<TProfile>>()(
    persist(
      (set) => ({
        accessToken: null,
        refreshToken: null,
        profile: null,
        setSession: ({ accessToken, refreshToken, profile }) =>
          set({ accessToken, refreshToken: refreshToken ?? null, profile }),
        setAccessToken: (accessToken) => set({ accessToken }),
        setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
        setProfile: (profile) => set({ profile }),
        clear: () => set({ accessToken: null, refreshToken: null, profile: null }),
      }),
      {
        name,
        version,
        migrate: (persisted, fromVersion) =>
          migrate(persisted, fromVersion) as AuthSessionState<TProfile>,
        ...(storage ? { storage: createJSONStorage(() => storage) } : {}),
        // Tarayıcıda token diske yazılmaz; native'de güvenli depoya yazılır.
        partialize: (state) =>
          (persistTokens
            ? {
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                profile: state.profile,
              }
            : { profile: state.profile }) as AuthSessionState<TProfile>,
      },
    ),
  );
}

export type AuthStore<TProfile> = ReturnType<typeof createAuthStore<TProfile>>;
