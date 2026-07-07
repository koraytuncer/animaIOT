import { TicketStatusBadge as BaseTicketStatusBadge } from '@repo/ui';
import type { TicketStatus } from '@repo/types';
import { TICKET_STATUS_LABEL } from '@/lib/labels';

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <BaseTicketStatusBadge status={status} label={TICKET_STATUS_LABEL[status]} />;
}
