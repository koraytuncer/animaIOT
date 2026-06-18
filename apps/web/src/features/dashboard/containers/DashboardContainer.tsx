import { useTranslation } from 'react-i18next';
import { useActiveFarmScope } from '@/hooks/useActiveFarmScope';
import { useDashboardSummary } from '../hooks/useDashboard';
import { HealthChart } from '../components/HealthChart';
import { SectionCards } from '../components/SectionCards';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardContainer() {
  const { farmId, queryOptions, hydrated } = useActiveFarmScope();
  const { t } = useTranslation();
  const { data: summary, isLoading, isError } = useDashboardSummary(
    farmId,
    queryOptions.enabled,
  );

  if (!hydrated || isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
        <Skeleton className="h-[300px]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards
            summary={summary}
            hasActiveFarm={!!farmId}
          />
          <div className="px-4 lg:px-6">
            <HealthChart
              distribution={summary.healthDistribution}
              total={summary.animals.total}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
