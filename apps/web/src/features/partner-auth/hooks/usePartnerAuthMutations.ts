import { useMutation } from '@tanstack/react-query';
import type { ChangePasswordInput, ForgotPasswordInput, ResetPasswordInput } from '@repo/types';
import { partnerAuthService } from '../services/partnerAuthService';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import type { PartnerLoginInput } from '../schemas/partnerAuthSchema';

export function usePartnerLogin() {
  return useMutation({
    mutationFn: (input: PartnerLoginInput) => partnerAuthService.partnerLogin(input),
    onSuccess: (result) =>
      usePartnerAuthStore
        .getState()
        .setSession({ accessToken: result.access_token, profile: result.partner }),
  });
}

/** Partner kullanıcısının parola değişimi — yeni refresh token httpOnly cookie'ye yazılır. */
export function usePartnerChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => partnerAuthService.changePassword(input),
    onSuccess: (tokens) => usePartnerAuthStore.getState().setAccessToken(tokens.access_token),
  });
}

/** Partner kullanıcısı için sıfırlama bağlantısı — bağlantı `/partner/reset-password`'e gider. */
export function usePartnerForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordInput) => partnerAuthService.forgotPassword(input),
  });
}

export function usePartnerResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => partnerAuthService.resetPassword(input),
  });
}
