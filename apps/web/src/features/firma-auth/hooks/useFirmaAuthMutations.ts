import { useMutation } from '@tanstack/react-query';
import { firmaAuthService } from '../services/firmaAuthService';
import { useFirmaAuthStore } from '@/store/firmaAuthStore';
import type { FirmaLoginInput } from '../schemas/firmaAuthSchema';

export function useFirmaLogin() {
  const setSession = useFirmaAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: FirmaLoginInput) => firmaAuthService.login(input),
    onSuccess: (result) => setSession(result),
  });
}
