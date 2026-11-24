import { useSyncExternalStore } from 'react';

/** zustand `persist` middleware'inin store'a eklediği API'nin kullanılan kısmı. */
export interface PersistApi {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
}

/**
 * Verilen persist store'larının tamamı localStorage'dan yüklendikten sonra true dönen
 * hook üretir. Korumalı route'lar oturum okunmadan yönlendirme yapmasın diye kullanılır.
 */
export function createPersistHydratedHook(...stores: PersistApi[]) {
  const allHydrated = () => stores.every((store) => store.persist.hasHydrated());

  const subscribe = (onStoreChange: () => void) => {
    const unsubscribers = stores.map((store) => store.persist.onFinishHydration(onStoreChange));
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  };

  return function usePersistHydrated() {
    return useSyncExternalStore(subscribe, allHydrated, () => false);
  };
}
