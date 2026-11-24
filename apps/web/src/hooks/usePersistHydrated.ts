import { createPersistHydratedHook } from '@repo/http';
import { partnerSession, userSession } from '@/core/api/session';
import { useFarmStore } from '@/store/farmStore';

/** localStorage'dan kullanıcı profili + çiftlik seçimi yüklendikten sonra true olur. */
export const usePersistHydrated = createPersistHydratedHook(userSession.useAuthStore, useFarmStore);

/** localStorage'dan partner profili yüklendikten sonra true olur. */
export const usePartnerPersistHydrated = partnerSession.usePersistHydrated;
