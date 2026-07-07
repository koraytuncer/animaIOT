import { useTranslation } from 'react-i18next';
import { TicketPriorityBadge as SharedTicketPriorityBadge } from '@repo/ui';
import type { TicketPriority } from '@repo/types';

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const { t } = useTranslation('tickets');
  return (
    <SharedTicketPriorityBadge priority={priority} label={t(`priority.${priority}`)} />
  );
}
