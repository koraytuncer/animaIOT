import { WebhookDeliveryStatus } from '@repo/types';
import { WEBHOOK_DELIVERY_STATUS_SOFT_BADGE } from '@repo/ui';
import { SoftStatusBadge } from '@repo/ui';
import { WEBHOOK_DELIVERY_STATUS_LABEL } from '@/lib/labels';

export function WebhookDeliveryStatusBadge({ status }: { status: WebhookDeliveryStatus }) {
  return (
    <SoftStatusBadge
      label={WEBHOOK_DELIVERY_STATUS_LABEL[status]}
      style={WEBHOOK_DELIVERY_STATUS_SOFT_BADGE[status]}
    />
  );
}
