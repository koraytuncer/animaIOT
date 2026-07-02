import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, LifeBuoy, SatelliteDish } from 'lucide-react';
import { Button, Card, Skeleton } from '@repo/ui';
import { useFirmaDeviceDetail } from '../hooks/useFirmaDevices';
import { FirmaDeviceInfoCard } from '../components/FirmaDeviceInfoCard';
import { FirmaTelemetryGrid } from '../components/FirmaTelemetryGrid';
import { FirmaTelemetryChart } from '../components/FirmaTelemetryChart';
import { FirmaDeviceStatusBadge } from '../components/FirmaDeviceStatusBadge';
import { FIRMA_ROUTES } from '@/routes/paths';

function DetailSkeleton() {
  return (
    <div className="p-6 lg:p-8">
      <Skeleton className="mb-6 h-8 w-48" />
      <div className="flex flex-col gap-6 lg:flex-row">
        <Skeleton className="h-[480px] w-full lg:w-80" />
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-[360px]" />
        </div>
      </div>
    </div>
  );
}

export function FirmaDeviceDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('firma');
  const { data, isLoading, isError } = useFirmaDeviceDetail(id);

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data) {
    return (
      <div className="p-6 lg:p-8">
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      </div>
    );
  }

  const { device, telemetry, history } = data;

  return (
    <div className="p-6 lg:p-8">
      {/* Üst bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">{device.deviceCode}</h1>
        <FirmaDeviceStatusBadge status={device.status} />
        <Button
          variant="outline"
          size="sm"
          className="ml-auto gap-2"
          onClick={() =>
            navigate(FIRMA_ROUTES.tickets, { state: { deviceId: device._id } })
          }
        >
          <LifeBuoy className="h-4 w-4" />
          {t('devices.openTicket')}
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sol: cihaz bilgileri */}
        <aside className="w-full shrink-0 lg:w-80">
          <FirmaDeviceInfoCard device={device} />
        </aside>

        {/* Sağ: cihaz telemetrisi */}
        <main className="flex min-w-0 flex-1 flex-col gap-6">
          {telemetry ? (
            <FirmaTelemetryGrid data={telemetry} />
          ) : (
            <Card className="flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-primary/1 to-card py-10 text-center text-sm text-muted-foreground">
              <SatelliteDish className="size-6 text-muted-foreground/50" />
              {t('telemetry.noData')}
            </Card>
          )}
          <FirmaTelemetryChart history={history} className="flex-1" />
        </main>
      </div>
    </div>
  );
}
