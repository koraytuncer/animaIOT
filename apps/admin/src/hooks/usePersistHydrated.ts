import { adminSession } from '@/core/api/session';

/** localStorage'dan admin profili yüklendikten sonra true olur. */
export const usePersistHydrated = adminSession.usePersistHydrated;
