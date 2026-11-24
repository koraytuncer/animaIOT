import { QueryClient, type DefaultOptions } from '@tanstack/react-query';

/** Tüm istemciler (web, admin, mobil) için ortak React Query varsayılanları. */
export const DEFAULT_QUERY_OPTIONS = {
  retry: 1,
  staleTime: 30_000,
} as const;

/**
 * Ortak varsayılanlarla QueryClient üretir. Platforma özel farklar `overrides` ile verilir
 * (web: pencere odağında yeniden çekme kapalı; mobil: AppState ile odak yönetimi).
 */
export function createAppQueryClient(overrides?: DefaultOptions['queries']): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { ...DEFAULT_QUERY_OPTIONS, ...overrides },
    },
  });
}
