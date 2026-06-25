import { useSyncExternalStore } from 'react';
import { useFirmaAuthStore } from '@/store/firmaAuthStore';

function hydrated() {
  return useFirmaAuthStore.persist.hasHydrated();
}

function subscribe(onStoreChange: () => void) {
  return useFirmaAuthStore.persist.onFinishHydration(onStoreChange);
}

/** localStorage'dan firma auth store yüklendikten sonra true olur. */
export function useFirmaPersistHydrated() {
  return useSyncExternalStore(subscribe, hydrated, () => false);
}
