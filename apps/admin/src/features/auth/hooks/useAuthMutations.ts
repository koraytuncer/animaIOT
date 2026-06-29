import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '../services/authService';
import { AdminAccessDeniedError } from '../errors';
import { useAuthStore } from '@/store/authStore';
import type { LoginInput } from '../schemas/authSchema';

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (result) => {
      setSession(result);
    },
    onError: (error) => {
      if (error instanceof AdminAccessDeniedError) {
        toast.error(error.message);
      }
    },
  });
}
