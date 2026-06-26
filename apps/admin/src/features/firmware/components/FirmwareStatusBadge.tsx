import { Badge } from '@repo/ui';
import type { FirmwareUpdateStatus } from '@repo/types';
import { FIRMWARE_UPDATE_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<FirmwareUpdateStatus, 'default' | 'secondary' | 'destructive'> = {
  pending: 'secondary',
  in_progress: 'default',
  success: 'default',
  failed: 'destructive',
  cancelled: 'secondary',
};

export function FirmwareStatusBadge({ status }: { status: FirmwareUpdateStatus }) {
  return <Badge variant={VARIANT[status]}>{FIRMWARE_UPDATE_STATUS_LABEL[status]}</Badge>;
}
