import { useMutation } from '@tanstack/react-query';
import { firmaAuthService } from '../services/firmaAuthService';
import { useFirmaAuthStore } from '@/store/firmaAuthStore';
import type { FirmaLoginInput, FirmaRegisterInput } from '../schemas/firmaAuthSchema';

export function useFirmaLogin() {
  const setSession = useFirmaAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: FirmaLoginInput) => firmaAuthService.login(input),
    onSuccess: (result) => setSession(result),
  });
}

export function useFirmaRegister() {
  return useMutation({
    mutationFn: (input: FirmaRegisterInput) => firmaAuthService.register(input),
  });
}
