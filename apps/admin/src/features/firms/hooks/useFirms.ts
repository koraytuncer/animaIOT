import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { firmsService } from '../services/firmsService';
import type {
  FirmConfigInput,
  FirmCreateInput,
  FirmEditInput,
  FirmSettingsInput,
} from '../schemas/firmSchema';

export const FIRMS_KEY = ['admin', 'firms'] as const;

export function firmDetailKey(id: string) {
  return [...FIRMS_KEY, id] as const;
}

export function useFirms() {
  return useQuery({
    queryKey: FIRMS_KEY,
    queryFn: ({ signal }) => firmsService.getAll(signal),
  });
}

export function useFirmDetail(id: string) {
  return useQuery({
    queryKey: firmDetailKey(id),
    queryFn: ({ signal }) => firmsService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreateFirm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FirmCreateInput) => firmsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: FIRMS_KEY }),
  });
}

export function useUpdateFirmInfo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: FirmEditInput }) =>
      firmsService.updateInfo(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
      qc.invalidateQueries({ queryKey: firmDetailKey(id) });
    },
  });
}

export function useApproveFirm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => firmsService.approve(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
      qc.invalidateQueries({ queryKey: firmDetailKey(id) });
    },
  });
}

export function useUpdateFirm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: FirmSettingsInput }) =>
      firmsService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: FIRMS_KEY });
      qc.invalidateQueries({ queryKey: firmDetailKey(id) });
    },
  });
}

export function useUpdateFirmConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: FirmConfigInput }) =>
      firmsService.updateConfigTemplate(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: firmDetailKey(id) });
    },
  });
}

export function useRegenerateApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => firmsService.regenerateApiKey(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: firmDetailKey(id) });
    },
  });
}

export function useAssignDevicesToFirm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, deviceIds }: { id: string; deviceIds: string[] }) =>
      firmsService.assignDevices(id, deviceIds),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: firmDetailKey(id) });
      qc.invalidateQueries({ queryKey: ['admin', 'devices'] });
    },
  });
}
