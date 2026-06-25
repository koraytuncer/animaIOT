import { Navigate } from 'react-router-dom';
import { useFirmaAuth } from '@/features/firma-auth/hooks/useFirmaAuth';
import { isFirmaProfileIncomplete } from '@/features/firma-settings/utils/firmaProfile';
import { FIRMA_ROUTES } from '@/routes/paths';
import { Skeleton } from '@repo/ui';

/** Firma profili tamamlanmamışsa onboarding'e yönlendirir. */
export function RequireFirmaProfile({ children }: { children: React.ReactNode }) {
  const { firma } = useFirmaAuth();

  if (!firma) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (isFirmaProfileIncomplete(firma)) {
    return <Navigate to={FIRMA_ROUTES.onboarding} replace />;
  }

  return <>{children}</>;
}
