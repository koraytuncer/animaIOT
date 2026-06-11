import { useSyncExternalStore } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useFarmStore } from '@/store/farmStore';

function storesHydrated() {
  return useAuthStore.persist.hasHydrated() && useFarmStore.persist.hasHydrated();
}

function subscribe(onStoreChange: () => void) {
  const unsubAuth = useAuthStore.persist.onFinishHydration(onStoreChange);
  const unsubFarm = useFarmStore.persist.onFinishHydration(onStoreChange);
  return () => {
    unsubAuth();
    unsubFarm();
  };
}

/** localStorage'dan auth + çiftlik store'ları yüklendikten sonra true olur. */
export function usePersistHydrated() {
  return useSyncExternalStore(subscribe, storesHydrated, () => false);
}
