import { useTranslation } from 'react-i18next';
import { DeviceStatus, DEVICE_STATUS_SOFT_BADGE } from '@repo/types';
import { SoftStatusBadge } from '@repo/ui';

interface DeviceStatusBadgeProps {
  status: DeviceStatus;
}

export function DeviceStatusBadge({ status }: DeviceStatusBadgeProps) {
  const { t } = useTranslation('devices');

  return (
    <SoftStatusBadge
      label={t(`status.${status}`)}
      style={DEVICE_STATUS_SOFT_BADGE[status]}
    />
  );
}
