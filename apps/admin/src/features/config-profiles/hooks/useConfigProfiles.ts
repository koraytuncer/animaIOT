import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { configProfilesService } from '../services/configProfilesService';
import type { ConfigProfileCreateInput, ConfigProfileUpdateInput } from '../types/configProfileTypes';

export const CONFIG_PROFILES_KEY = ['admin', 'config-profiles'] as const;

export function configProfileDetailKey(id: string) {
  return [...CONFIG_PROFILES_KEY, id] as const;
}

export function useConfigProfiles() {
  return useQuery({
    queryKey: CONFIG_PROFILES_KEY,
    queryFn: ({ signal }) => configProfilesService.getAll(signal),
  });
}

export function useConfigProfileDetail(id: string) {
  return useQuery({
    queryKey: configProfileDetailKey(id),
    queryFn: ({ signal }) => configProfilesService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreateConfigProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ConfigProfileCreateInput) => configProfilesService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: CONFIG_PROFILES_KEY }),
  });
}

export function useUpdateConfigProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ConfigProfileUpdateInput }) =>
      configProfilesService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: CONFIG_PROFILES_KEY });
      qc.invalidateQueries({ queryKey: configProfileDetailKey(id) });
    },
  });
}

export function useDeleteConfigProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => configProfilesService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: CONFIG_PROFILES_KEY }),
  });
}
