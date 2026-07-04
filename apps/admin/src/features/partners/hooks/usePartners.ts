import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { partnersService } from '../services/partnersService';
import type {
  PartnerConfigInput,
  PartnerCreateInput,
  PartnerEditInput,
  PartnerSettingsInput,
} from '../schemas/partnerSchema';

export const FIRMS_KEY = ['admin', 'partners'] as const;

export function partnerDetailKey(id: string) {
  return [...FIRMS_KEY, id] as const;
}

export function usePartners() {
  return useQuery({
    queryKey: FIRMS_KEY,
    queryFn: ({ signal }) => partnersService.getAll(signal),
  });
}

export function usePartnerDetail(id: string) {
  return useQuery({
    queryKey: partnerDetailKey(id),
    queryFn: ({ signal }) => partnersService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreatePartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PartnerCreateInput) => partnersService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: FIRMS_KEY }),
  });
}

export function useUpdatePartnerInfo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PartnerEditInput }) =>
      partnersService.updateInfo(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
      qc.invalidateQueries({ queryKey: partnerDetailKey(id) });
    },
  });
}

export function useApprovePartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => partnersService.approve(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
      qc.invalidateQueries({ queryKey: partnerDetailKey(id) });
    },
  });
}

export function useUpdatePartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PartnerSettingsInput }) =>
      partnersService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
      qc.invalidateQueries({ queryKey: partnerDetailKey(id) });
    },
  });
}

export function useUpdatePartnerConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PartnerConfigInput }) =>
      partnersService.updateConfigTemplate(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: partnerDetailKey(id) });
    },
  });
}

export function useRegenerateApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => partnersService.regenerateApiKey(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: partnerDetailKey(id) });
    },
  });
}

export function useAssignDevicesToPartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, deviceIds }: { id: string; deviceIds: string[] }) =>
      partnersService.assignDevices(id, deviceIds),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: partnerDetailKey(id) });
      qc.invalidateQueries({ queryKey: ['admin', 'devices'] });
    },
  });
}
