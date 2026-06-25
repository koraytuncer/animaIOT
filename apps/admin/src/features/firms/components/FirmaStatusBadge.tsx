import { Badge } from '@repo/ui';
import type { FirmaStatus } from '@repo/types';
import { FIRMA_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<FirmaStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'outline',
  active: 'default',
  suspended: 'destructive',
};

export function FirmaStatusBadge({ status }: { status: FirmaStatus }) {
  return <Badge variant={VARIANT[status]}>{FIRMA_STATUS_LABEL[status]}</Badge>;
}
