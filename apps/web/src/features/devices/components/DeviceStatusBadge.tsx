import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { DeviceStatus } from '../types/deviceTypes';

interface DeviceStatusBadgeProps {
  status: DeviceStatus;
}

export function DeviceStatusBadge({ status }: DeviceStatusBadgeProps) {
  const { t } = useTranslation('devices');

  return (
    <Badge variant={status === 'online' ? 'default' : 'secondary'}>
      {t(`status.${status}`)}
    </Badge>
  );
}
