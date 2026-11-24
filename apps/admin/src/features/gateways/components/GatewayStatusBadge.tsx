import { GatewayStatus } from '@repo/types';
import { GATEWAY_STATUS_SOFT_BADGE } from '@repo/ui';
import { SoftStatusBadge } from '@repo/ui';
import { GATEWAY_STATUS_LABEL } from '@/lib/labels';

export function GatewayStatusBadge({ status }: { status: GatewayStatus }) {
  return (
    <SoftStatusBadge
      label={GATEWAY_STATUS_LABEL[status]}
      style={GATEWAY_STATUS_SOFT_BADGE[status]}
    />
  );
}
