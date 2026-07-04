import { Badge, cn } from '@repo/ui';
import type { FirmwareUpdateStatus } from '@repo/types';
import { FIRMWARE_UPDATE_STATUS_LABEL } from '@/lib/labels';

// Yumusak (soft) badge stilleri — semantic token'lar (CLAUDE.md: hardcoded renk yok)
const STYLE: Record<FirmwareUpdateStatus, string> = {
  pending: 'border-warning/30 bg-warning/10 text-warning',
  in_progress: 'border-info/30 bg-info/10 text-info',
  success: 'border-success/30 bg-success/10 text-success',
  failed: 'border-destructive/30 bg-destructive/10 text-destructive',
  cancelled: 'border-border bg-muted text-muted-foreground',
};

export function FirmwareStatusBadge({ status }: { status: FirmwareUpdateStatus }) {
  return (
    <Badge variant="outline" className={cn('font-medium', STYLE[status])}>
      {FIRMWARE_UPDATE_STATUS_LABEL[status]}
    </Badge>
  );
}
