import {
  AUTH_ROUTES,
  type AuthResult,
  type AuthUserProfile,
  type ChangePasswordInput,
  type ForgotPasswordInput,
  type PartnerLoginResult,
  type ProfileUpdateInput,
  type ResetPasswordInput,
  type TokenResponse,
} from '@repo/types';
import type { HttpClient } from './client';

/** Kayıt gövdesi — `POST /auth/register` (RegisterDto ile hizalı). */
export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  country?: string;
  language?: string;
  accountType?: string;
}

export interface CredentialsInput {
  email: string;
  password: string;
}

/**
 * Kimlik doğrulama uçlarının tek istemci sarmalayıcısı — web, admin ve mobil aynı
 * çağrıları kullanır. Yol sabitleri `@repo/types`'tan gelir (backend ile ortak).
 *
 * Çıkışta refresh token yalnızca gövde akışında (native) verilir; cookie modunda
 * tarayıcı httpOnly cookie'yi kendisi gönderir.
 */
export function createAuthApi(http: HttpClient) {
  return {
    login: async (input: CredentialsInput): Promise<AuthResult> => {
      const { data } = await http.post<AuthResult>(AUTH_ROUTES.login, input);
      return data;
    },

    register: async (input: RegisterInput): Promise<AuthResult> => {
      const { data } = await http.post<AuthResult>(AUTH_ROUTES.register, input);
      return data;
    },

    partnerLogin: async (input: CredentialsInput): Promise<PartnerLoginResult> => {
      const { data } = await http.post<PartnerLoginResult>(AUTH_ROUTES.partnerLogin, input);
      return data;
    },

    /** Best-effort: çağıran yerel oturumu her durumda temizler. */
    logout: async (refreshToken?: string | null): Promise<void> => {
      await http.post(AUTH_ROUTES.logout, refreshToken ? { refresh_token: refreshToken } : {}, {
        silentError: true,
        silentSuccess: true,
      });
    },

    /** Tüm oturumlar kapanır; yanıttaki yeni token(lar) çağıran tarafından saklanmalıdır. */
    changePassword: async (input: ChangePasswordInput): Promise<TokenResponse> => {
      const { data } = await http.post<TokenResponse>(AUTH_ROUTES.changePassword, input);
      return data;
    },

    /**
     * Sıfırlama bağlantısı ister. Yanıt hesabın varlığından bağımsız olarak aynıdır; çağıran
     * kendi onay ekranını gösterdiği için başarı bildirimi bastırılır.
     */
    forgotPassword: async (input: ForgotPasswordInput): Promise<void> => {
      await http.post(AUTH_ROUTES.forgotPassword, input, { silentSuccess: true });
    },

    /** E-postadaki token ile yeni parola belirler; kullanıcının tüm oturumları kapanır (yeni token dönmez). */
    resetPassword: async (input: ResetPasswordInput): Promise<void> => {
      await http.post(AUTH_ROUTES.resetPassword, input);
    },

    getProfile: async (): Promise<AuthUserProfile> => {
      const { data } = await http.get<AuthUserProfile>(AUTH_ROUTES.me);
      return data;
    },

    updateProfile: async (
      input: ProfileUpdateInput,
      options?: { silentSuccess?: boolean },
    ): Promise<AuthUserProfile> => {
      const { data } = await http.patch<AuthUserProfile>(AUTH_ROUTES.me, input, {
        silentSuccess: options?.silentSuccess,
      });
      return data;
    },
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;
