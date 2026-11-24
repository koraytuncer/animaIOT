import { useFarmStore } from '@/store/farmStore';
import { useFarms } from './useFarms';

/**
 * Aktif çiftlik kimliği — kullanıcı seçimi yoksa (veya seçilen çiftlik artık listede değilse)
 * ilk çiftliğe düşer. Liste/dashboard ekranlarında tekrar eden mantığın tek kaynağı.
 */
export function useActiveFarmId(): string | undefined {
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  if (!farms || farms.length === 0) return undefined;
  return farms.some((farm) => farm._id === activeFarmId) ? (activeFarmId ?? undefined) : farms[0]._id;
}
