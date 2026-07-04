import { Badge, cn } from '@repo/ui';
import type { DeviceStatus } from '@repo/types';
import { DEVICE_STATUS_LABEL } from '@/lib/labels';

// Yumusak (soft) badge stilleri — semantic token'lar (CLAUDE.md: hardcoded renk yok)
const STYLE: Record<DeviceStatus, { badge: string; dot: string }> = {
  online: {
    badge: 'border-success/30 bg-success/10 text-success',
    dot: 'bg-success',
  },
  offline: {
    badge: 'border-destructive/30 bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  unknown: {
    badge: 'border-border bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
};

export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  const style = STYLE[status];
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium', style.badge)}>
      <span className={cn('size-1.5 rounded-full', style.dot)} />
      {DEVICE_STATUS_LABEL[status]}
    </Badge>
  );
}
