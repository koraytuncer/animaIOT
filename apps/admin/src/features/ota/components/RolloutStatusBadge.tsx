import { FirmwareUpdateStatus } from '@repo/types';
import { Badge } from '@repo/ui';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Ban,
} from 'lucide-react';

interface RolloutStatusBadgeProps {
  status: FirmwareUpdateStatus;
}

const CONFIG: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  [FirmwareUpdateStatus.Pending]: {
    label: 'Bekliyor',
    icon: Clock,
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  [FirmwareUpdateStatus.InProgress]: {
    label: 'Devam Ediyor',
    icon: Loader2,
    className: 'border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  [FirmwareUpdateStatus.Success]: {
    label: 'Başarılı',
    icon: CheckCircle2,
    className: 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
  },
  [FirmwareUpdateStatus.Failed]: {
    label: 'Hata',
    icon: XCircle,
    className: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
  },
  [FirmwareUpdateStatus.Cancelled]: {
    label: 'İptal',
    icon: Ban,
    className: 'border-muted bg-muted text-muted-foreground',
  },
};

export function RolloutStatusBadge({ status }: RolloutStatusBadgeProps) {
  const cfg = CONFIG[status] ?? CONFIG[FirmwareUpdateStatus.Pending];
  const Icon = cfg.icon;
  return (
    <Badge
      variant="outline"
      className={`gap-1.5 text-xs font-medium ${cfg.className}`}
    >
      <Icon className={`size-3 ${status === FirmwareUpdateStatus.InProgress ? 'animate-spin' : ''}`} />
      {cfg.label}
    </Badge>
  );
}
