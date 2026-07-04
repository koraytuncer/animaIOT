import { Navigate } from 'react-router-dom';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import { Skeleton } from '@repo/ui';

export function RequireFarm({ children }: { children: React.ReactNode }) {
  const { data: farms, isLoading } = useFarms();
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  // Kurumsal kullanıcı ve şirket bilgileri eksikse → onboarding step 1'e yönlendir
  const isCorporate = user?.accountType === 'corporate';
  const hasCorporateInfo = !!(user?.taxNumber && user?.companyName);

  if (isCorporate && !hasCorporateInfo) {
    return <Navigate to={ROUTES.onboarding} replace />;
  }

  // Çiftlik yoksa → onboarding'e yönlendir
  if (!farms || farms.length === 0) {
    return <Navigate to={ROUTES.onboarding} replace />;
  }

  return <>{children}</>;
}
