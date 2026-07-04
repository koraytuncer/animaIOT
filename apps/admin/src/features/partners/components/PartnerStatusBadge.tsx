import { Badge } from '@repo/ui';
import type { PartnerStatus } from '@repo/types';
import { PARTNER_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<PartnerStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  active: 'default',
  suspended: 'destructive',
};

export function PartnerStatusBadge({ status }: { status: PartnerStatus }) {
  return <Badge variant={VARIANT[status]}>{PARTNER_STATUS_LABEL[status]}</Badge>;
}
