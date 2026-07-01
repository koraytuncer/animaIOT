import { useTranslation } from 'react-i18next';
import { Badge } from '@repo/ui';
import type { TicketPriority } from '@repo/types';

const VARIANT: Record<TicketPriority, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  low: 'outline',
  normal: 'secondary',
  high: 'destructive',
};

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const { t } = useTranslation('tickets');
  return <Badge variant={VARIANT[priority]}>{t(`priority.${priority}`)}</Badge>;
}
