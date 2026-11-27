import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ChangePasswordInput, ForgotPasswordInput, ResetPasswordInput } from '@repo/types';
import { authService } from '../services/authService';
import { AdminAccessDeniedError } from '../errors';
import { useAuthStore } from '@/store/authStore';
import type { LoginInput } from '../schemas/authSchema';

export function useLogin() {
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (result) => {
      useAuthStore.getState().setSession({ accessToken: result.access_token, profile: result.user });
    },
    onError: (error) => {
      if (error instanceof AdminAccessDeniedError) {
        toast.error(error.message);
      }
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

/** E-postadaki token ile yeni parola; sunucu tüm oturumları kapatır, yeniden giriş gerekir. */
export function useResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => authService.resetPassword(input),
  });
}
