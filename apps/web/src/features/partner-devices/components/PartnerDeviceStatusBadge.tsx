import { useTranslation } from 'react-i18next';
import { Badge, cn } from '@repo/ui';
import { DeviceStatus } from '@repo/types';

// Yumuşak (soft) badge stilleri — admin panelindeki DeviceStatusBadge ile tutarlı
const STYLE: Record<DeviceStatus, { badge: string; dot: string }> = {
  [DeviceStatus.Online]: {
    badge: 'border-success/30 bg-success/10 text-success',
    dot: 'bg-success',
  },
  [DeviceStatus.Offline]: {
    badge: 'border-destructive/30 bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  [DeviceStatus.Unknown]: {
    badge: 'border-border bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
};

export function PartnerDeviceStatusBadge({ status }: { status: DeviceStatus }) {
  const { t } = useTranslation('partner');
  const style = STYLE[status];
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium', style.badge)}>
      <span className={cn('size-1.5 rounded-full', style.dot)} />
      {t(`deviceStatus.${status}`)}
    </Badge>
  );
}
