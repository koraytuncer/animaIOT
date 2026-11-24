import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { WifiOff } from 'lucide-react';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Skeleton,
} from '@repo/ui';

export function RequireFarm({ children }: { children: React.ReactNode }) {
  const { data: farms, isLoading, isError, isFetching, refetch } = useFarms();
  const { user } = useAuth();
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  // Liste alınamadıysa "çiftlik yok" sayma — mevcut kullanıcıyı onboarding'e atmak yerine tekrar denet.
  if (isError && !farms) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Empty role="alert">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WifiOff />
            </EmptyMedia>
            <EmptyTitle>{t('status.unexpectedError')}</EmptyTitle>
            <EmptyDescription>{t('status.loadFailed')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" loading={isFetching} onClick={() => void refetch()}>
              {t('actions.retry')}
            </Button>
          </EmptyContent>
        </Empty>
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
