import { useTranslation } from 'react-i18next';
import { TicketStatusBadge as BaseTicketStatusBadge } from '@repo/ui';
import type { TicketStatus } from '@repo/types';

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { t } = useTranslation('tickets');
  return <BaseTicketStatusBadge status={status} label={t(`status.${status}`)} />;
}
