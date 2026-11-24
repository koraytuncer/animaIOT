import { useEffect } from 'react';
import { AccountType } from '@repo/types';
import { SessionGate } from '@repo/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePersistHydrated } from '@/hooks/usePersistHydrated';
import { ROUTES } from '@/routes/paths';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const hydrated = usePersistHydrated();
  const { user, logout } = useAuth();
  const isAdmin = user?.accountType === AccountType.Admin;

  // Yönetici olmayan bir profil kalmışsa oturum tamamen kapatılır.
  useEffect(() => {
    if (hydrated && user && !isAdmin) void logout();
  }, [hydrated, user, isAdmin, logout]);

  return (
    <SessionGate hydrated={hydrated} authenticated={isAdmin} loginPath={ROUTES.login}>
      {children}
    </SessionGate>
  );
}
