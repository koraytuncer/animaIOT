import { Badge } from '@/components/ui/badge';
import type { DeviceStatus } from '../types/deviceTypes';
import { DEVICE_STATUS_LABELS } from '../types/deviceTypes';

interface DeviceStatusBadgeProps {
  status: DeviceStatus;
}

export function DeviceStatusBadge({ status }: DeviceStatusBadgeProps) {
  return (
    <Badge variant={status === 'online' ? 'default' : 'secondary'}>
      {DEVICE_STATUS_LABELS[status]}
    </Badge>
  );
}
