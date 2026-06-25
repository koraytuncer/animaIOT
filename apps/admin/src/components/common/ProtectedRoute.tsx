import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { AccountType } from '@repo/types';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePersistHydrated } from '@/hooks/usePersistHydrated';
import { ROUTES } from '@/routes/paths';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const hydrated = usePersistHydrated();
  const { token, user, logout } = useAuth();
  const isAdmin = user?.accountType === AccountType.Admin;

  useEffect(() => {
    if (hydrated && token && user && !isAdmin) logout();
  }, [hydrated, token, user, isAdmin, logout]);

  if (!hydrated) return null;
  if (!token || !isAdmin) return <Navigate to={ROUTES.login} replace />;
  return <>{children}</>;
}
