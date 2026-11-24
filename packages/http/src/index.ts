/**
 * Platformdan bağımsız çekirdek — web, admin ve mobil (React Native) aynı kodu kullanır.
 * Tarayıcıya özel bağlayıcılar (sonner, Web Locks, sekmeler arası eşitleme) `@repo/http/web`'tedir.
 */
export type { ApiResponse } from '@repo/types';
export {
  createHttpClient,
  type CreateHttpClientOptions,
  type HttpClient,
  type NotifyType,
  type SessionTransport,
} from './client';
export {
  createAuthStore,
  type AuthSessionState,
  type AuthStore,
  type CreateAuthStoreOptions,
  type SessionInput,
} from './authStore';
export { createAuthApi, type AuthApi, type CredentialsInput, type RegisterInput } from './authApi';
export { createAppQueryClient, DEFAULT_QUERY_OPTIONS } from './queryClient';
export { createPersistHydratedHook, type PersistApi } from './persistHydrated';
