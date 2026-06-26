import { Badge } from '@repo/ui';
import type { GatewayStatus } from '@repo/types';
import { GATEWAY_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<GatewayStatus, 'default' | 'secondary' | 'destructive'> = {
  online: 'default',
  offline: 'destructive',
  maintenance: 'secondary',
};

export function GatewayStatusBadge({ status }: { status: GatewayStatus }) {
  return <Badge variant={VARIANT[status]}>{GATEWAY_STATUS_LABEL[status]}</Badge>;
}
