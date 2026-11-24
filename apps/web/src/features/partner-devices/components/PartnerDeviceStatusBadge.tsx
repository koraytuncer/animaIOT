import { useTranslation } from 'react-i18next';
import { DeviceStatus } from '@repo/types';
import { DEVICE_STATUS_SOFT_BADGE } from '@repo/ui';
import { SoftStatusBadge } from '@repo/ui';

export function PartnerDeviceStatusBadge({ status }: { status: DeviceStatus }) {
  const { t } = useTranslation('partner');

  return (
    <SoftStatusBadge
      label={t(`deviceStatus.${status}`)}
      style={DEVICE_STATUS_SOFT_BADGE[status]}
    />
  );
}
