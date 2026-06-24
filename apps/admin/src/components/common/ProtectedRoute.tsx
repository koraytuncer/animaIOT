import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePersistHydrated } from '@/hooks/usePersistHydrated';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const hydrated = usePersistHydrated();
  const { token } = useAuth();

  if (!hydrated) return null;
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
