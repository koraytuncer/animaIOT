import { useSyncExternalStore } from 'react';
import { useAuthStore } from '@/store/authStore';

function storesHydrated() {
  return useAuthStore.persist.hasHydrated();
}

function subscribe(onStoreChange: () => void) {
  return useAuthStore.persist.onFinishHydration(onStoreChange);
}

/** localStorage'dan auth store yüklendikten sonra true olur. */
export function usePersistHydrated() {
  return useSyncExternalStore(subscribe, storesHydrated, () => false);
}
