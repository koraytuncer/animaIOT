import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, LifeBuoy } from 'lucide-react';
import { Button, Skeleton } from '@repo/ui';
import { useFirmaDeviceDetail } from '../hooks/useFirmaDevices';
import { FirmaTelemetryGrid } from '../components/FirmaTelemetryGrid';
import { FirmaTelemetryChart } from '../components/FirmaTelemetryChart';
import { FirmaDeviceStatusBadge } from '../components/FirmaDeviceStatusBadge';
import { FIRMA_ROUTES } from '@/routes/paths';

export function FirmaDeviceDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('firma');
  const { data, isLoading, isError } = useFirmaDeviceDetail(id);

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 lg:p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }
  if (isError || !data) {
    return (
      <div className="p-4 lg:p-6">
        <p className="text-destructive">{t('common:status.unexpectedError')}</p>
      </div>
    );
  }

  const { device, telemetry, history } = data;

  return (
    <div className="p-4 lg:p-6">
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

      <div className="flex flex-col gap-6">
        <FirmaTelemetryGrid data={telemetry} />
        <FirmaTelemetryChart history={history} className="min-h-[360px]" />
      </div>
    </div>
  );
}
