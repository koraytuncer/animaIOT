import { useParams } from 'react-router-dom';
import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { InfoRow } from '@/components/common/InfoRow';
import { ROUTES } from '@/routes/paths';
import { Card, Skeleton } from '@repo/ui';
import { useGatewayDetail } from '../hooks/useGateways';
import { GatewayStatusBadge } from '../components/GatewayStatusBadge';
import { SignalQualityIndicator } from '../components/SignalQualityIndicator';
import { DEVICE_STATUS_LABEL } from '@/lib/labels';
import { formatDateTime } from '@/lib/date';

export function GatewayDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading } = useGatewayDetail(id);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-72 w-full lg:w-80" />
          <Skeleton className="h-96 flex-1" />
        </div>
      </div>
    );
  }
  if (!data) return null;

  const { gateway, connectedDevices } = data;

  return (
    <DetailPageLayout
      title={gateway.name}
      backTo={ROUTES.gateways}
      sidebar={
        <Card className="gap-0 overflow-hidden p-0">
          <div className="divide-y divide-border/60 px-5 py-1">
            <InfoRow label="Kod" value={gateway.gatewayCode} />
            <InfoRow label="Durum">
              <GatewayStatusBadge status={gateway.status} />
            </InfoRow>
            <InfoRow label="Sinyal">
              <SignalQualityIndicator quality={gateway.signalQuality} />
            </InfoRow>
            <InfoRow label="Frekans" value={`${gateway.frequency} MHz`} />
            <InfoRow label="Bağlı Cihaz" value={String(gateway.connectedDeviceCount)} />
            {gateway.location?.address && (
              <InfoRow label="Adres" value={gateway.location.address} />
            )}
            {gateway.lastSeenAt && (
              <InfoRow label="Son Görülme" value={formatDateTime(gateway.lastSeenAt)} />
            )}
          </div>
        </Card>
      }
    >
      <Card className="p-0">
        <div className="border-b border-border/60 px-6 py-4">
          <h2 className="text-base font-semibold">Bağlı Cihazlar</h2>
        </div>
        <div className="divide-y divide-border/60">
          {connectedDevices.length === 0 ? (
            <p className="px-6 py-4 text-sm text-muted-foreground">
              Bağlı cihaz yok.
            </p>
          ) : (
            connectedDevices.map((d) => (
              <div key={d._id} className="flex items-center justify-between px-6 py-3">
                <span className="font-medium">{d.deviceCode}</span>
                <span className="text-sm text-muted-foreground">
                  {DEVICE_STATUS_LABEL[d.status]}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </DetailPageLayout>
  );
}
