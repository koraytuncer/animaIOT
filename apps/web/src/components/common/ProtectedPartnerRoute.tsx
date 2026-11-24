import { SessionGate } from '@repo/ui';
import { usePartnerAuth } from '@/features/partner-auth/hooks/usePartnerAuth';
import { usePartnerPersistHydrated } from '@/hooks/usePersistHydrated';
import { PARTNER_ROUTES } from '@/routes/paths';

export function ProtectedPartnerRoute({ children }: { children: React.ReactNode }) {
  const hydrated = usePartnerPersistHydrated();
  const { isAuthenticated } = usePartnerAuth();

  return (
    <SessionGate
      hydrated={hydrated}
      authenticated={isAuthenticated}
      loginPath={PARTNER_ROUTES.login}
    >
      {children}
    </SessionGate>
  );
}
