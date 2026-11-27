import { useMutation } from '@tanstack/react-query';
import type {
  AuthResult,
  ChangePasswordInput,
  ForgotPasswordInput,
  ProfileUpdateInput,
} from '@repo/types';
import i18n from '@/i18n';
import { authService } from '../services/authService';
import { useAuthStore } from '@/store/authStore';
import type { LoginInput, RegisterInput } from '../schemas/authSchema';

function startSession(result: AuthResult) {
  useAuthStore.getState().setSession({
    accessToken: result.access_token,
    refreshToken: result.refresh_token,
    profile: result.user,
  });
  const language = result.user.language;
  if (language && i18n.language !== language) {
    void i18n.changeLanguage(language);
  }
}

export function useLogin() {
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: startSession,
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterInput) => authService.register(input),
    onSuccess: startSession,
  });
}

/** Kurumsal onboarding adım 1 — şirket bilgilerini günceller. */
export function useUpdateProfile(options?: { silentSuccess?: boolean }) {
  return useMutation({
    mutationFn: (input: ProfileUpdateInput) => authService.updateProfile(input, options),
    onSuccess: (updatedUser) => {
      const current = useAuthStore.getState().profile;
      if (current) useAuthStore.getState().setProfile({ ...current, ...updatedUser });
    },
  });
}

/**
 * Parola değişimi: backend tüm oturumları kapatır ve bu cihaz için yeni token çifti döner;
 * çift hemen saklanır, aksi halde eski refresh token ile bir sonraki yenileme oturumu düşürür.
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => authService.changePassword(input),
    onSuccess: (tokens) => {
      if (tokens.refresh_token) {
        useAuthStore.getState().setTokens(tokens.access_token, tokens.refresh_token);
      }
    },
  });
}

/**
 * Sıfırlama bağlantısı ister — yanıt hesabın varlığından bağımsızdır. Bağlantı web'deki
 * `/reset-password` sayfasına gider; yeni şifre orada belirlenir.
 */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => authService.forgotPassword(input),
  });
}
