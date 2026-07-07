import { QueryClient } from '@tanstack/react-query';

/** Web ve admin için ortak React Query varsayılanları. */
export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
        staleTime: 30_000,
      },
    },
  });
}
