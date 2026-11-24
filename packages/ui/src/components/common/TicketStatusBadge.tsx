import { Badge } from '../badge';
import type { TicketStatus } from '@repo/types';
import { TICKET_STATUS_BADGE_VARIANT } from '../../lib/statusVariants';

interface TicketStatusBadgeProps {
  status: TicketStatus;
  label: string;
}

/** Destek talebi durum rozeti — etiket uygulama katmanından gelir (i18n veya admin TR). */
export function TicketStatusBadge({ status, label }: TicketStatusBadgeProps) {
  return <Badge variant={TICKET_STATUS_BADGE_VARIANT[status]}>{label}</Badge>;
}
