import { Badge } from '@repo/ui';
import type { TicketStatus } from '@repo/types';
import { TICKET_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<TicketStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  open: 'destructive',
  in_progress: 'default',
  resolved: 'secondary',
  closed: 'outline',
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <Badge variant={VARIANT[status]}>{TICKET_STATUS_LABEL[status]}</Badge>;
}
