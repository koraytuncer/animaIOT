import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  simulatorControlService,
  type ProvisionPayload,
} from '../services/simulatorControlService';

export const SIM_STATUS_KEY = ['simulator', 'status'] as const;

/** Kontrol sunucusu durumu — 5 sn'de bir canli yenilenir. */
export function useSimulatorStatus() {
  return useQuery({
    queryKey: SIM_STATUS_KEY,
    queryFn: () => simulatorControlService.getStatus(),
    refetchInterval: 5000,
    retry: false,
  });
}

export function useProvisionDevices() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProvisionPayload) => simulatorControlService.provision(payload),
    onSuccess: (res) => {
      toast.success(`${res.created.length} cihaz uretildi (toplam ${res.total}).`);
      qc.invalidateQueries({ queryKey: SIM_STATUS_KEY });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useStartDevices() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (deviceCodes?: string[]) => simulatorControlService.start(deviceCodes),
    onSuccess: () => {
      toast.success('Cihazlar baslatildi.');
      qc.invalidateQueries({ queryKey: SIM_STATUS_KEY });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useStopDevices() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (deviceCodes?: string[]) => simulatorControlService.stop(deviceCodes),
    onSuccess: () => {
      toast.success('Cihazlar durduruldu.');
      qc.invalidateQueries({ queryKey: SIM_STATUS_KEY });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useSetScenario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ deviceCode, scenario }: { deviceCode: string; scenario: string }) =>
      simulatorControlService.setScenario(deviceCode, scenario),
    onSuccess: () => qc.invalidateQueries({ queryKey: SIM_STATUS_KEY }),
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRemoveDevices() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (deviceCodes: string[]) => simulatorControlService.remove(deviceCodes),
    onSuccess: () => {
      toast.success('Cihaz(lar) silindi.');
      qc.invalidateQueries({ queryKey: SIM_STATUS_KEY });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useClearFleet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => simulatorControlService.clear(),
    onSuccess: () => {
      toast.success('Tum sanal cihazlar temizlendi.');
      qc.invalidateQueries({ queryKey: SIM_STATUS_KEY });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
