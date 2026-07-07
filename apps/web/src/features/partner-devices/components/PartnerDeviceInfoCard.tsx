import { Cpu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, Card } from '@repo/ui';
import { timeAgo } from '@/features/animals/utils/format';
import { PartnerDeviceStatusBadge } from './PartnerDeviceStatusBadge';
import type { PartnerDevice } from '../types/partnerDeviceTypes';

function InfoRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      {children ?? (
        <span className="text-right text-sm font-semibold">
          {value?.trim() || <span className="text-muted-foreground/40">—</span>}
        </span>
      )}
    </div>
  );
}

export function PartnerDeviceInfoCard({ device }: { device: PartnerDevice }) {
  const { t } = useTranslation('partner');

  const policyLabel = device.updatePolicy
    ? t(`devices.updatePolicyValues.${device.updatePolicy}`)
    : undefined;

  return (
    <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/1 to-card py-0">
      {/* Kimlik başlığı */}
      <div className="flex flex-col items-center gap-3 border-b border-border/60 px-5 py-7">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted ring-1 ring-border/60">
          <Cpu className="size-7 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="font-mono font-semibold leading-tight">{device.deviceCode}</p>
          {device.hardwareType && (
            <p className="mt-0.5 text-sm text-muted-foreground">{device.hardwareType}</p>
          )}
        </div>
        <PartnerDeviceStatusBadge status={device.status} />
      </div>

      {/* Cihaz bilgileri */}
      <div className="divide-y divide-border/60 px-5 py-2">
        <InfoRow label={t('devices.firmware')} value={device.firmwareVersion} />
        <InfoRow
          label={t('devices.protocol')}
          value={device.protocol?.toUpperCase()}
        />
        <InfoRow
          label={t('devices.targetType')}
          value={device.targetType?.toUpperCase()}
        />
        <InfoRow
          label={t('devices.interval')}
          value={
            device.intervalSec != null
              ? t('devices.seconds', { value: device.intervalSec })
              : undefined
          }
        />
        <InfoRow label={t('devices.updatePolicy')} value={policyLabel} />
        <InfoRow
          label={t('devices.updateChannel')}
          value={device.updateChannel?.toUpperCase()}
        />
        {device.configProfileName ? (
          <InfoRow label={t('devices.configProfile')} value={device.configProfileName} />
        ) : null}
        <InfoRow label={t('devices.ota')}>
          <Badge variant={device.otaEnabled ? 'default' : 'secondary'}>
            {device.otaEnabled ? t('devices.otaActive') : t('devices.otaPassive')}
          </Badge>
        </InfoRow>
        <InfoRow
          label={t('devices.lastSeen')}
          value={device.lastSeenAt ? timeAgo(device.lastSeenAt) : undefined}
        />
      </div>
    </Card>
  );
}
