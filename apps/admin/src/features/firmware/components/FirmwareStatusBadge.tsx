import { FirmwareUpdateStatus } from '@repo/types';
import { FIRMWARE_UPDATE_STATUS_SOFT_BADGE } from '@repo/ui';
import { SoftStatusBadge } from '@repo/ui';
import { FIRMWARE_UPDATE_STATUS_LABEL } from '@/lib/labels';

export function FirmwareStatusBadge({ status }: { status: FirmwareUpdateStatus }) {
  return (
    <SoftStatusBadge
      label={FIRMWARE_UPDATE_STATUS_LABEL[status]}
      style={FIRMWARE_UPDATE_STATUS_SOFT_BADGE[status]}
    />
  );
}
