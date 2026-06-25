import { Badge } from '@repo/ui';
import type { TicketPriority } from '@repo/types';
import { TICKET_PRIORITY_LABEL } from '@/lib/labels';

const VARIANT: Record<TicketPriority, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  low: 'outline',
  normal: 'secondary',
  high: 'destructive',
};

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  return <Badge variant={VARIANT[priority]}>{TICKET_PRIORITY_LABEL[priority]}</Badge>;
}
