import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { firmwareService } from '../services/firmwareService';
import type { FirmwareUploadInput, FirmwareRolloutInput } from '../schemas/firmwareSchema';

export const FIRMWARE_KEY = ['admin', 'firmware'] as const;

export function firmwareDetailKey(id: string) {
  return [...FIRMWARE_KEY, id] as const;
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

export function useUploadFirmware() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ input, file }: { input: FirmwareUploadInput; file: File }) =>
      firmwareService.upload(input, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: FIRMWARE_KEY }),
  });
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
    },
  });
}
