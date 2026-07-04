import { useSyncExternalStore } from 'react';
import { usePartnerAuthStore } from '@/store/partnerAuthStore';

function hydrated() {
  return usePartnerAuthStore.persist.hasHydrated();
}

function subscribe(onStoreChange: () => void) {
  return usePartnerAuthStore.persist.onFinishHydration(onStoreChange);
}

/** localStorage'dan partner auth store yüklendikten sonra true olur. */
export function usePartnerPersistHydrated() {
  return useSyncExternalStore(subscribe, hydrated, () => false);
}
