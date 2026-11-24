import { Badge } from '../badge';
import type { TicketPriority } from '@repo/types';
import { TICKET_PRIORITY_BADGE_VARIANT } from '../../lib/statusVariants';

interface TicketPriorityBadgeProps {
  priority: TicketPriority;
  label: string;
}

export function TicketPriorityBadge({ priority, label }: TicketPriorityBadgeProps) {
  return <Badge variant={TICKET_PRIORITY_BADGE_VARIANT[priority]}>{label}</Badge>;
}
