import { Badge } from '../badge';
import { TICKET_PRIORITY_BADGE_VARIANT, type TicketPriority } from '@repo/types';

interface TicketPriorityBadgeProps {
  priority: TicketPriority;
  label: string;
}

export function TicketPriorityBadge({ priority, label }: TicketPriorityBadgeProps) {
  return <Badge variant={TICKET_PRIORITY_BADGE_VARIANT[priority]}>{label}</Badge>;
}
