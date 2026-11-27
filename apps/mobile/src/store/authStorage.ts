import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { StateStorage } from 'zustand/middleware';

/**
 * Auth store kalıcılığı — token'lar işletim sisteminin güvenli deposunda (Keychain / Keystore),
 * kullanıcı profili AsyncStorage'da tutulur. Paylaşımlı `createAuthStore`'a depo olarak verilir.
 *
 * Neden ayrı: SecureStore değer başına ~2 KB sınırına sahiptir; profil nesnesi büyüyebilir
 * ama hassas olan yalnızca token'lardır. Web'de SecureStore yoktur → AsyncStorage'a düşülür.
 */
const ACCESS_TOKEN_KEY = 'animaiot-auth.access-token';
const REFRESH_TOKEN_KEY = 'animaiot-auth.refresh-token';

/** Store biçimi sürümü — 2'den önce alanlar `token` / `user` adını taşıyordu. */
const CURRENT_VERSION = 2;

const secureAvailable = Platform.OS !== 'web';

interface PersistedAuth {
  state?: {
    accessToken?: string | null;
    refreshToken?: string | null;
    /** Eski (v0/v1) alan adı. */
    token?: string | null;
    [key: string]: unknown;
  };
  version?: number;
}

async function setSecure(key: string, value: string | null | undefined): Promise<void> {
  if (value) await SecureStore.setItemAsync(key, value);
  else await SecureStore.deleteItemAsync(key);
}

async function readItem(name: string): Promise<string | null> {
  const raw = await AsyncStorage.getItem(name);
  if (!secureAvailable) return raw;

  const parsed: PersistedAuth = raw ? (JSON.parse(raw) as PersistedAuth) : {};
  const state = parsed.state ?? {};
  const { accessToken: plainAccess, token: legacyAccess, refreshToken: plainRefresh, ...rest } = state;

  // Geçiş: çok eski sürüm token'ları AsyncStorage'da düz metin tutuyordu. İlk okumada güvenli
  // depoya taşınır ve AsyncStorage'daki kopya silinir — kullanıcı oturumu kapanmaz.
  if (plainAccess || legacyAccess || plainRefresh) {
    await setSecure(ACCESS_TOKEN_KEY, plainAccess ?? legacyAccess);
    await setSecure(REFRESH_TOKEN_KEY, plainRefresh);
    await AsyncStorage.setItem(name, JSON.stringify({ ...parsed, state: rest }));
  }

  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ]);

  if (!raw && !accessToken && !refreshToken) return null;

  // Eski sürüm kaydı, store'un `migrate` adımının beklediği eski alan adlarıyla döndürülür.
  const isLegacy = (parsed.version ?? 0) < CURRENT_VERSION;
  const tokens = isLegacy
    ? { token: accessToken ?? null, refreshToken: refreshToken ?? null }
    : { accessToken: accessToken ?? null, refreshToken: refreshToken ?? null };

  return JSON.stringify({ ...parsed, state: { ...rest, ...tokens } });
}

export const authStorage: StateStorage = {
  async getItem(name) {
    try {
      return await readItem(name);
    } catch {
      // Bozuk kayıt / depo hatası: oturumsuz başla — uygulama açılış ekranında takılmasın.
      return null;
    }
  },

  async setItem(name, value) {
    if (!secureAvailable) {
      await AsyncStorage.setItem(name, value);
      return;
    }

    const parsed = JSON.parse(value) as PersistedAuth;
    const { accessToken, refreshToken, token: _legacy, ...rest } = parsed.state ?? {};
    await Promise.all([
      setSecure(ACCESS_TOKEN_KEY, accessToken),
      setSecure(REFRESH_TOKEN_KEY, refreshToken),
      AsyncStorage.setItem(name, JSON.stringify({ ...parsed, state: rest })),
    ]);
  },

  async removeItem(name) {
    await AsyncStorage.removeItem(name);
    if (!secureAvailable) return;
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  },
};
