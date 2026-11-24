import { SessionGate } from '@repo/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePersistHydrated } from '@/hooks/usePersistHydrated';
import { ROUTES } from '@/routes/paths';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const hydrated = usePersistHydrated();
  const { isAuthenticated } = useAuth();

  return (
    <SessionGate hydrated={hydrated} authenticated={isAuthenticated} loginPath={ROUTES.login}>
      {children}
    </SessionGate>
  );
}
