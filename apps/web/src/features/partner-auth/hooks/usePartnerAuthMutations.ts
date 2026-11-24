import { useMutation } from '@tanstack/react-query';
import type { ChangePasswordInput } from '@repo/types';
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
