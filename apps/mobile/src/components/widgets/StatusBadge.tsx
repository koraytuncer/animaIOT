import { Text } from '@/components/ui';
import { cn } from '@/lib/utils';

export type StatusTone = 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'muted';

const toneClass: Record<StatusTone, string> = {
  default: 'bg-background',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  destructive: 'bg-destructive/10',
  info: 'bg-info/10',
  muted: 'bg-border',
};

const toneTextClass: Record<StatusTone, string> = {
  default: 'text-foreground',
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-destructive',
  info: 'text-info',
  muted: 'text-muted-foreground',
};

/** Semantik durum rozeti — radius ölçeği gereği `rounded-md` (pill değil). */
export function StatusBadge({ label, tone = 'default' }: { label: string; tone?: StatusTone }) {
  return (
    <Text
      className={cn(
        'overflow-hidden rounded-md px-2 py-1 text-xs font-medium',
        toneClass[tone],
        toneTextClass[tone],
      )}
    >
      {label}
    </Text>
  );
}
