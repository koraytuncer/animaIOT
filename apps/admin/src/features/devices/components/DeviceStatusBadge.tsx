import { Badge } from '@repo/ui';
import type { DeviceStatus } from '@repo/types';
import { DEVICE_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<DeviceStatus, 'default' | 'secondary' | 'destructive'> = {
  online: 'default',
  offline: 'destructive',
  unknown: 'secondary',
};

export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  return <Badge variant={VARIANT[status]}>{DEVICE_STATUS_LABEL[status]}</Badge>;
}
