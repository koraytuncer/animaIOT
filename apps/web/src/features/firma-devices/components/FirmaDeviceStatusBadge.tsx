import { useTranslation } from 'react-i18next';
import { Badge } from '@repo/ui';
import { DeviceStatus } from '@repo/types';

const VARIANT: Record<DeviceStatus, 'default' | 'secondary' | 'destructive'> = {
  [DeviceStatus.Online]: 'default',
  [DeviceStatus.Offline]: 'destructive',
  [DeviceStatus.Unknown]: 'secondary',
};

export function FirmaDeviceStatusBadge({ status }: { status: DeviceStatus }) {
  const { t } = useTranslation('firma');
  return <Badge variant={VARIANT[status]}>{t(`deviceStatus.${status}`)}</Badge>;
}
