import { useMutation } from '@tanstack/react-query';
import type {
  AuthResult,
  ChangePasswordInput,
  ForgotPasswordInput,
  ProfileUpdateInput,
  ResetPasswordInput,
} from '@repo/types';
import i18n, { setLanguage } from '@/core/i18n';
import { authService } from '../services/authService';
import { useAuthStore } from '@/store/authStore';
import type { LoginInput, RegisterInput } from '../schemas/authSchema';

function startSession(result: AuthResult) {
  useAuthStore.getState().setSession({ accessToken: result.access_token, profile: result.user });
  const language = result.user.language;
  if (language && i18n.language !== language) {
    void setLanguage(language);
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
 * Parola değişimi: backend tüm oturumları kapatır ve bu sekme için yeni access token döner
 * (yeni refresh token httpOnly cookie'ye yazılır).
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => authService.changePassword(input),
    onSuccess: (tokens) => useAuthStore.getState().setAccessToken(tokens.access_token),
  });
}

/** Sıfırlama bağlantısı ister — yanıt hesabın varlığından bağımsızdır (onay ekranı formda). */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => authService.forgotPassword(input),
  });
}

/** E-postadaki token ile yeni parola; sunucu tüm oturumları kapatır, kullanıcı yeniden giriş yapar. */
export function useResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => authService.resetPassword(input),
  });
}
