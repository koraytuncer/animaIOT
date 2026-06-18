import { useMutation } from '@tanstack/react-query';
import i18n from '@/core/i18n';
import { authService } from '../services/authService';
import { useAuthStore } from '@/store/authStore';
import type { LoginInput, RegisterInput } from '../schemas/authSchema';

function syncLanguage(language?: string) {
  if (language && i18n.language !== language) {
    void i18n.changeLanguage(language);
  }
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (result) => {
      setSession(result);
      syncLanguage(result.user.language);
    },
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: RegisterInput) => authService.register(input),
    onSuccess: (result) => {
      setSession(result);
      syncLanguage(result.user.language);
    },
  });
}
