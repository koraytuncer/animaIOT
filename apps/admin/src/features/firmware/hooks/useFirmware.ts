import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { firmwareService } from '../services/firmwareService';
import type { FirmwareUploadInput, FirmwareRolloutInput } from '../schemas/firmwareSchema';

export const FIRMWARE_KEY = ['admin', 'firmware'] as const;
export const ROLLOUT_KEY = ['admin', 'rollouts'] as const;

export function firmwareDetailKey(id: string) {
  return [...FIRMWARE_KEY, id] as const;
}

export function rolloutDetailKey(id: string) {
  return [...ROLLOUT_KEY, id] as const;
}

export function useFirmwareList() {
  return useQuery({
    queryKey: FIRMWARE_KEY,
    queryFn: ({ signal }) => firmwareService.getAll(signal),
  });
}

export function useFirmwareDetail(id: string) {
  return useQuery({
    queryKey: firmwareDetailKey(id),
    queryFn: ({ signal }) => firmwareService.getById(id, signal),
    enabled: !!id,
  });
}

/** Firmware yükleme mutasyonu + yüzde cinsinden ilerleme (yükleme yokken null). */
export function useUploadFirmware() {
  const qc = useQueryClient();
  const [progress, setProgress] = useState<number | null>(null);

  const mutation = useMutation({
    mutationFn: ({ input, file }: { input: FirmwareUploadInput; file: File }) => {
      setProgress(0);
      return firmwareService.upload(input, file, setProgress);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: FIRMWARE_KEY }),
    onSettled: () => setProgress(null),
  });

  return { ...mutation, progress };
}

export function useDeleteFirmware() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => firmwareService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: FIRMWARE_KEY }),
  });
}

export function useCreateRollout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FirmwareRolloutInput) => firmwareService.createRollout(input),
    onSuccess: (_data, input) => {
      qc.invalidateQueries({ queryKey: FIRMWARE_KEY });
      qc.invalidateQueries({ queryKey: firmwareDetailKey(input.firmwareId) });
      qc.invalidateQueries({ queryKey: ROLLOUT_KEY });
    },
  });
}

export function useRolloutList() {
  return useQuery({
    queryKey: ROLLOUT_KEY,
    queryFn: ({ signal }) => firmwareService.getRollouts(signal),
    refetchInterval: (query) => {
      const rollouts = query.state.data;
      const hasActive = rollouts?.some(
        (r) =>
          r.status === 'in_progress' || r.status === 'pending',
      );
      return hasActive ? 10_000 : false;
    },
  });
}

export function useRolloutDetail(rolloutId: string) {
  return useQuery({
    queryKey: rolloutDetailKey(rolloutId),
    queryFn: ({ signal }) => firmwareService.getRolloutDetail(rolloutId, signal),
    enabled: !!rolloutId,
    // Rollout (veya geri dönüşü) devam ederken canlı ilerleme için sık yenile; bitince polling'i durdur.
    refetchInterval: (query) => {
      const status = query.state.data?.rollout.status;
      const rollback = query.state.data?.rollbackProgress;
      const isActive =
        status === 'in_progress' ||
        status === 'pending' ||
        (rollback ? rollback.pending + rollback.inProgress > 0 : false);
      return isActive ? 5_000 : false;
    },
  });
}

export function useCancelRollout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ rolloutId, rollback }: { rolloutId: string; rollback?: boolean }) =>
      firmwareService.cancelRollout(rolloutId, { rollback }),
    onSuccess: (_data, { rolloutId }) => {
      qc.invalidateQueries({ queryKey: ROLLOUT_KEY });
      qc.invalidateQueries({ queryKey: rolloutDetailKey(rolloutId) });
    },
  });
}

