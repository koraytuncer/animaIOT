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
      const { token, refreshToken } = useAuthStore.getState();
      if (token && refreshToken) {
        useAuthStore.getState().setSession({ access_token: token, refresh_token: refreshToken, user });
      }
      qc.invalidateQueries({ queryKey: ACCOUNT_KEY });
    },
  });
}
