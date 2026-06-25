import { useTranslation } from 'react-i18next';
import { Badge } from '@repo/ui';
import { TicketStatus } from '@repo/types';

const VARIANT: Record<TicketStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  [TicketStatus.Open]: 'destructive',
  [TicketStatus.InProgress]: 'default',
  [TicketStatus.Resolved]: 'secondary',
  [TicketStatus.Closed]: 'outline',
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { t } = useTranslation('tickets');
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
