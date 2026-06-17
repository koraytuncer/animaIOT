import { Navigate } from 'react-router-dom';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { ROUTES } from '@/routes/paths';
import { Skeleton } from '@/components/ui/skeleton';

export function RequireFarm({ children }: { children: React.ReactNode }) {
  const { data: farms, isLoading } = useFarms();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (!farms || farms.length === 0) {
    return <Navigate to={ROUTES.onboarding} replace />;
  }

  return <>{children}</>;
}
