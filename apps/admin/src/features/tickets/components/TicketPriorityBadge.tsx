import { TicketPriorityBadge as SharedTicketPriorityBadge } from '@repo/ui';
import type { TicketPriority } from '@repo/types';
import { TICKET_PRIORITY_LABEL } from '@/lib/labels';

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <SharedTicketPriorityBadge
      priority={priority}
      label={TICKET_PRIORITY_LABEL[priority]}
    />
  );
}
