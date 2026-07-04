import { Navigate } from 'react-router-dom';
import { usePartnerAuth } from '@/features/partner-auth/hooks/usePartnerAuth';
import { usePartnerPersistHydrated } from '@/hooks/usePartnerPersistHydrated';

export function ProtectedPartnerRoute({ children }: { children: React.ReactNode }) {
  const hydrated = usePartnerPersistHydrated();
  const { token } = usePartnerAuth();

  if (!hydrated) return null;
  if (!token) return <Navigate to="/partner/login" replace />;
  return <>{children}</>;
}
