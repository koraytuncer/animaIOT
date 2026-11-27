import { describe, expect, it } from 'vitest';
import type { StateStorage } from 'zustand/middleware';
import { createAuthStore } from './authStore';

interface Profile {
  id: string;
}

function memoryStorage() {
  const data = new Map<string, string>();
  const storage: StateStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { storage, read: (key: string) => JSON.parse(data.get(key) ?? 'null') };
}

describe('createAuthStore', () => {
  it('tarayıcı modunda (varsayılan) yalnızca profil kalıcı depoya yazılır', () => {
    const { storage, read } = memoryStorage();
    const store = createAuthStore<Profile>({ name: 'web-auth', storage });

    store.getState().setSession({ accessToken: 'a', refreshToken: 'r', profile: { id: '1' } });

    expect(store.getState().accessToken).toBe('a');
    expect(read('web-auth').state).toEqual({ profile: { id: '1' } });
  });

  it('persistTokens ile token’lar da (güvenli) depoya yazılır', () => {
    const { storage, read } = memoryStorage();
    const store = createAuthStore<Profile>({ name: 'native-auth', storage, persistTokens: true });

    store.getState().setSession({ accessToken: 'a', refreshToken: 'r', profile: { id: '1' } });
    store.getState().setTokens('a2', 'r2');

    expect(read('native-auth').state).toEqual({
      accessToken: 'a2',
      refreshToken: 'r2',
      profile: { id: '1' },
    });
  });

  it('clear tüm oturum alanlarını sıfırlar', () => {
    const { storage, read } = memoryStorage();
    const store = createAuthStore<Profile>({ name: 'clear-auth', storage, persistTokens: true });

    store.getState().setSession({ accessToken: 'a', refreshToken: 'r', profile: { id: '1' } });
    store.getState().clear();

    expect(store.getState()).toMatchObject({ accessToken: null, refreshToken: null, profile: null });
    expect(read('clear-auth').state).toEqual({ accessToken: null, refreshToken: null, profile: null });
  });
});
