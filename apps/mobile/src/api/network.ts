import { onlineManager } from '@tanstack/react-query';
import * as Network from 'expo-network';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

/** Bilinmeyen durum çevrimiçi sayılır — yanlış "çevrimdışı" bandı göstermektense. */
function isOnline(state: Network.NetworkState): boolean {
  return state.isConnected !== false && state.isInternetReachable !== false;
}

/**
 * React Query'nin çevrimiçi durumu cihazın ağ durumuna bağlanır (`expo-network`). RN'de tarayıcı
 * `online`/`offline` olayları yoktur; bu olmadan bağlantı geri geldiğinde sorgular yenilenmez.
 * Web önizlemede React Query zaten tarayıcı olaylarını dinler.
 */
if (Platform.OS !== 'web') {
  onlineManager.setEventListener((setOnline) => {
    void Network.getNetworkStateAsync()
      .then((state) => setOnline(isOnline(state)))
      .catch(() => undefined);
    const subscription = Network.addNetworkStateListener((state) => setOnline(isOnline(state)));
    return () => subscription.remove();
  });
}

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange);
const getSnapshot = () => onlineManager.isOnline();

/** Cihaz çevrimiçi mi — bağlantı bandı için (kaynak: React Query `onlineManager`). */
export function useIsOnline(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot);
}
