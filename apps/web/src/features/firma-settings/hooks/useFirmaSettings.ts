import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { firmaSettingsService } from '../services/firmaSettingsService';
import { useFirmaAuthStore } from '@/store/firmaAuthStore';
import type { FirmaSettingsInput } from '../schemas/firmaSettingsSchema';

export const FIRMA_ME_KEY = ['firma', 'me'] as const;

export function useFirmaProfile() {
  return useQuery({
    queryKey: FIRMA_ME_KEY,
    queryFn: firmaSettingsService.getMe,
  });
}

export function useUpdateFirmaSettings(options?: { silentSuccess?: boolean }) {
  const qc = useQueryClient();
  const setFirma = useFirmaAuthStore((s) => s.setFirma);
  return useMutation({
    mutationFn: (input: FirmaSettingsInput) =>
      firmaSettingsService.update(input, options?.silentSuccess),
    onSuccess: (firma) => {
      setFirma(firma);
      qc.setQueryData(FIRMA_ME_KEY, firma);
    },
  });
}
