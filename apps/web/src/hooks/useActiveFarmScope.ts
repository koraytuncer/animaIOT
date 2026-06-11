import { useFarmStore } from '@/store/farmStore';
import { usePersistHydrated } from './usePersistHydrated';

/** Sidebar switcher'daki aktif çiftlik + farm-scoped sorgu ayarları. */
export function useActiveFarmScope() {
  const hydrated = usePersistHydrated();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);

  return {
    hydrated,
    activeFarmId,
    farmId: activeFarmId ?? undefined,
    queryOptions: { enabled: hydrated && !!activeFarmId },
  } as const;
}