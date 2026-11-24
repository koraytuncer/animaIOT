import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Card, Skeleton } from '@repo/ui';
import { useAnimalDetail } from '../hooks/useAnimals';
import { useTelemetryStream } from '../hooks/useTelemetryStream';
import { AnimalInfoCard } from '../components/AnimalInfoCard';
import { DeviceCard } from '../components/DeviceCard';
import { TelemetryGrid } from '../components/TelemetryGrid';
import { TelemetryHistoryChart } from '../components/TelemetryHistoryChart';

const EMPTY_TELEMETRY = {
  animalActivity: 0,
  rumination: 0,
  bodyTemperature: 0,
  heartRate: 0,
  bloodOxygen: 0,
  updatedAt: new Date().toISOString(),
};

function DetailSkeleton() {
  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <Skeleton className="h-[480px] w-full lg:w-80" />
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-[360px]" />
        </div>
      </div>
    </div>
  );
}

export function AnimalDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('animals');
  const { data, isLoading } = useAnimalDetail(id);
  const hasDevice = Boolean(data?.device);
  const { telemetry: live, connected } = useTelemetryStream(
    hasDevice ? id : undefined,
    data?.telemetry ?? EMPTY_TELEMETRY,
  );

  if (isLoading) return <DetailSkeleton />;
  if (!data) return null;

  const { animal, device } = data;
  const showTelemetry = hasDevice && (Boolean(data.telemetry) || connected);

  const deviceLive =
    device && live
      ? {
          ...device,
          battery: live.battery ?? device.battery,
          coverStatus:
            live.coverOpen !== undefined
              ? live.coverOpen
                ? ('open' as const)
                : ('closed' as const)
              : device.coverStatus,
          lastCommunication: live.updatedAt,
        }
      : device;

  return (
    <div className="p-6 lg:p-8">
      {/* Üst bar */}
      <div className="mb-6 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('common:actions.back')}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">{t('detailTitle')}</h1>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sol: resim + hayvan bilgileri + cihaz bilgileri */}
        <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-80">
          <AnimalInfoCard animal={animal} />
          {deviceLive ? (
            <DeviceCard data={deviceLive} />
          ) : (
            <Card className="flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-primary/1 to-card py-10 text-center text-sm text-muted-foreground">
              <Cpu className="size-6 text-muted-foreground/50" />
              {t('devices:unassigned')}
            </Card>
          )}
        </aside>

        {/* Sağ içerik */}
        <main className="flex flex-1 flex-col gap-6">
          {device ? (
            showTelemetry ? (
              <TelemetryGrid data={live} />
            ) : (
              <p className="text-sm text-muted-foreground">{t('telemetry.waiting')}</p>
            )
          ) : null}
          {device && id && <TelemetryHistoryChart animalId={id} className="flex-1" />}
        </main>
      </div>
    </div>
  );
}
