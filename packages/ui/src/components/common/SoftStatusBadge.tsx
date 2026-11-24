import { Badge } from '../badge';
import { cn } from '../../lib/utils';
import type { SoftBadgeStyle } from '../../lib/statusVariants';

interface SoftStatusBadgeProps {
  label: string;
  style: SoftBadgeStyle;
  className?: string;
}

/** Semantic token tabanli yumusak durum rozeti — admin ve web ortak pattern. */
export function SoftStatusBadge({ label, style, className }: SoftStatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium', style.badge, className)}>
      {style.dot ? <span className={cn('size-1.5 rounded-full', style.dot)} /> : null}
      {label}
    </Badge>
  );
}
