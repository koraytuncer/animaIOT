import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { partnerSettingsService } from '../services/partnerSettingsService';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';
import type { PartnerSettingsInput } from '../schemas/partnerSettingsSchema';

export const PARTNER_ME_KEY = ['partner', 'me'] as const;

export function usePartnerProfile() {
  return useQuery({
    queryKey: PARTNER_ME_KEY,
    queryFn: partnerSettingsService.getMe,
  });
}

export function useUpdatePartnerSettings(options?: { silentSuccess?: boolean }) {
  const qc = useQueryClient();
  const setPartner = usePartnerAuthStore((s) => s.setProfile);
  return useMutation({
    mutationFn: (input: PartnerSettingsInput) =>
      partnerSettingsService.update(input, options?.silentSuccess),
    onSuccess: (partner) => {
      setPartner(partner);
      qc.setQueryData(PARTNER_ME_KEY, partner);
    },
  });
}
