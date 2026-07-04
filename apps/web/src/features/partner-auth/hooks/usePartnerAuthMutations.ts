import { useMutation } from '@tanstack/react-query';
import { partnerAuthService } from '../services/partnerAuthService';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import type { PartnerLoginInput } from '../schemas/partnerAuthSchema';

export function usePartnerLogin() {
  const setSession = usePartnerAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: PartnerLoginInput) => partnerAuthService.login(input),
    onSuccess: (result) => setSession(result),
  });
}
