import { Navigate } from 'react-router-dom';
import { usePartnerAuth } from '@/features/partner-auth/hooks/usePartnerAuth';
import { isPartnerProfileIncomplete } from '@/features/partner-settings/utils/partnerProfile';
import { PARTNER_ROUTES } from '@/routes/paths';
import { Skeleton } from '@repo/ui';

/** Partner profili tamamlanmamışsa onboarding'e yönlendirir. */
export function RequirePartnerProfile({ children }: { children: React.ReactNode }) {
  const { partner } = usePartnerAuth();

  if (!partner) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (isPartnerProfileIncomplete(partner)) {
    return <Navigate to={PARTNER_ROUTES.onboarding} replace />;
  }

  return <>{children}</>;
}
