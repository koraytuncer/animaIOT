import { Navigate } from 'react-router-dom';
import { useFirmaAuth } from '@/features/firma-auth/hooks/useFirmaAuth';
import { useFirmaPersistHydrated } from '@/hooks/useFirmaPersistHydrated';

export function ProtectedFirmaRoute({ children }: { children: React.ReactNode }) {
  const hydrated = useFirmaPersistHydrated();
  const { token } = useFirmaAuth();

  if (!hydrated) return null;
  if (!token) return <Navigate to="/firma/login" replace />;
  return <>{children}</>;
}
