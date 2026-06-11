import { useQuery } from '@tanstack/react-query';
import { telemetryService } from '../services/telemetryService';

export function useLatestTelemetry(animalId: string | null) {
  return useQuery({
    queryKey: ['telemetry', 'latest', animalId],
    queryFn: () => telemetryService.getLatest(animalId!),
    enabled: !!animalId,
  });
}

export function useTelemetryHistory(animalId: string | null) {
  return useQuery({
    queryKey: ['telemetry', 'history', animalId],
    queryFn: () => telemetryService.getHistory(animalId!),
    enabled: !!animalId,
  });
}
