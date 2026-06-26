import { Badge } from '@repo/ui';
import type { WebhookDeliveryStatus } from '@repo/types';
import { WEBHOOK_DELIVERY_STATUS_LABEL } from '@/lib/labels';

const VARIANT: Record<WebhookDeliveryStatus, 'default' | 'secondary' | 'destructive'> = {
  success: 'default',
  failed: 'destructive',
  pending: 'secondary',
};

export function WebhookDeliveryStatusBadge({ status }: { status: WebhookDeliveryStatus }) {
  return <Badge variant={VARIANT[status]}>{WEBHOOK_DELIVERY_STATUS_LABEL[status]}</Badge>;
}
