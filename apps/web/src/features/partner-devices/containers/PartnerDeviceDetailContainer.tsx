import { PARTNER_ROUTES } from '@/routes/paths';
import { Button, Card, Skeleton } from '@repo/ui';
import { ArrowLeft, LifeBuoy, SatelliteDish } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { PartnerDeviceInfoCard } from '../components/PartnerDeviceInfoCard';
import { PartnerTelemetryChart } from '../components/PartnerTelemetryChart';
import { PartnerTelemetryGrid } from '../components/PartnerTelemetryGrid';
import { usePartnerDeviceDetail } from '../hooks/usePartnerDevices';
import { usePartnerTelemetryStream } from '../hooks/usePartnerTelemetryStream';
import type { DeviceTelemetryPoint } from '../types/partnerDeviceTypes';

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

function toHistoryPoint(
  telemetry: NonNullable<ReturnType<typeof usePartnerTelemetryStream>['telemetry']>,
): DeviceTelemetryPoint {
  return {
    date: telemetry.updatedAt,
    bodyTemperature: telemetry.bodyTemperature,
    heartRate: telemetry.heartRate,
    bloodOxygen: telemetry.bloodOxygen,
    activity: telemetry.activity,
    rumination: telemetry.rumination,
    batteryLevel: telemetry.batteryLevel,
    signalStrength: telemetry.signalStrength,
  };
}

export function PartnerDeviceDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('partner');
  const { data, isLoading, isError } = usePartnerDeviceDetail(id);
  const { telemetry: live } = usePartnerTelemetryStream(id, data?.telemetry ?? null);
  const [history, setHistory] = useState<DeviceTelemetryPoint[]>(data?.history ?? []);

  // Sunucudan gelen geçmiş yenilendiğinde tabanı değiştir (effect yerine render sırasında türet).
  const [prevBaseHistory, setPrevBaseHistory] = useState(data?.history);
  if (data?.history && prevBaseHistory !== data.history) {
    setPrevBaseHistory(data.history);
    setHistory(data.history);
  }

  // Canlı akıştan gelen her yeni ölçümü grafiğin sonuna ekle (en fazla 500 nokta).
  const [prevLive, setPrevLive] = useState(live);
  if (live && prevLive !== live) {
    setPrevLive(live);
    const point = toHistoryPoint(live);
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (last?.date === point.date) return prev;
      return [...prev.slice(-499), point];
    });
  }

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data) {
    return (
      <div className="p-6 lg:p-8">
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      </div>
    );
  }

  const { device } = data;
  const displayTelemetry = live ?? data.telemetry;

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('common:actions.back')}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">{device.deviceCode}</h1>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto gap-2"
          onClick={() =>
            navigate(PARTNER_ROUTES.tickets, { state: { deviceId: device._id } })
          }
        >
          <LifeBuoy className="h-4 w-4" />
          {t('devices.openTicket')}
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-80">
          <PartnerDeviceInfoCard device={device} />
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-6">
          {displayTelemetry ? (
            <PartnerTelemetryGrid data={displayTelemetry} />
          ) : (
            <Card className="flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-primary/1 to-card py-10 text-center text-sm text-muted-foreground">
              <SatelliteDish className="size-6 text-muted-foreground/50" />
              {t('telemetry.noData')}
            </Card>
          )}
          <PartnerTelemetryChart history={history} className="flex-1" />
        </main>
      </div>
    </div>
  );
}
