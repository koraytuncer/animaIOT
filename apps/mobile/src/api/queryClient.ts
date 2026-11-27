import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { createAppQueryClient } from '@repo/http';
import { defaultShouldDehydrateQuery, focusManager, type Query } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { AppState, Platform, type AppStateStatus } from 'react-native';
import './network';

/** Kalıcı önbelleğin ömrü — çevrimdışı açılışta en fazla bu kadar eski veri gösterilir. */
const PERSIST_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Ortak React Query varsayılanları (`@repo/http`) — web/admin ile aynı retry ve staleTime.
 * - `gcTime` kalıcı önbellek ömrüyle aynı: daha kısa olursa geri yüklenen veri hemen atılır.
 * - `networkMode: 'always'`: çevrimdışıyken sorgu "duraklatılmaz", başarısız olur — ekranlar
 *   önbellekteki veriyi göstermeye devam eder, önbellek yoksa `ErrorView` (sonsuz yükleme yok).
 */
export const queryClient = createAppQueryClient({
  gcTime: PERSIST_MAX_AGE_MS,
  networkMode: 'always',
});

/**
 * Hafif çevrimdışı önbellek: başarılı sorgular AsyncStorage'a yazılır, açılışta geri yüklenir.
 * Token'lar sorgu önbelleğinde yoktur (SecureStore'dadır). Telemetri geçmişi (grafik, 1000'e
 * kadar nokta) boyut nedeniyle saklanmaz.
 */
const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'animaiot-query-cache',
  throttleTime: 1_000,
});

function shouldPersistQuery(query: Query): boolean {
  const [root, kind] = query.queryKey;
  if (root === 'animals' && kind === 'history') return false;
  return defaultShouldDehydrateQuery(query);
}

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: PERSIST_MAX_AGE_MS,
  // Uygulama sürümü değişince eski biçimdeki önbellek atılır.
  buster: Constants.expoConfig?.version ?? '',
  dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
};

/** Çıkışta diskteki önbellek de silinir (aynı cihazda sonraki hesap görmesin). */
export function removePersistedCache(): Promise<void> {
  return Promise.resolve(persister.removeClient()).catch(() => undefined);
}

/**
 * RN'de "pencere odağı" olayı yoktur — uygulama ön plana döndüğünde React Query'ye haber verilir,
 * böylece bayat sorgular arka plandan dönüşte yenilenir ve arka plandayken polling durur.
 */
function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== 'web') {
    focusManager.setFocused(status === 'active');
  }
}

AppState.addEventListener('change', onAppStateChange);
