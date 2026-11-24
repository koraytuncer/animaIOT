import { DeviceStatus } from '@repo/types';
import { DEVICE_STATUS_SOFT_BADGE } from '@repo/ui';
import { SoftStatusBadge } from '@repo/ui';
import { DEVICE_STATUS_LABEL } from '@/lib/labels';

export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  return (
    <SoftStatusBadge
      label={DEVICE_STATUS_LABEL[status]}
      style={DEVICE_STATUS_SOFT_BADGE[status]}
    />
  );
}
