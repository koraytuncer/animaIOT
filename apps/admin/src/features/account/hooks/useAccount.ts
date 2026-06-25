import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { accountService } from '../services/accountService';
import type { AccountInput } from '../schemas/accountSchema';
import { useAuthStore } from '@/store/authStore';

export const ACCOUNT_KEY = ['account', 'profile'] as const;

export function useAccountProfile() {
  return useQuery({
    queryKey: ACCOUNT_KEY,
    queryFn: () => accountService.getProfile(),
  });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AccountInput) => accountService.updateProfile(input),
    onSuccess: (user) => {
      const token = useAuthStore.getState().token;
      if (token) useAuthStore.getState().setSession({ access_token: token, user });
      qc.invalidateQueries({ queryKey: ACCOUNT_KEY });
    },
  });
}
