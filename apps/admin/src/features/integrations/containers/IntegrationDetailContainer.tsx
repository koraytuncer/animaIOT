import { useParams } from 'react-router-dom';
import { NO_PERMISSION_HINT, usePermission } from '@/hooks/usePermission';
import { DetailPageLayout } from '@/components/common/DetailPageLayout';
import { InfoRow } from '@/components/common/InfoRow';
import { ROUTES } from '@/routes/paths';
import { Button, Card, Skeleton, Badge } from '@repo/ui';
import { Send } from 'lucide-react';
import { useWebhookDetail, useWebhookDeliveries, useTestWebhook } from '../hooks/useIntegrations';
import { WebhookDeliveryStatusBadge } from '../components/WebhookDeliveryStatusBadge';
import { formatDateTime } from '@/lib/date';

export function IntegrationDetailContainer() {
  const { id = '' } = useParams<{ id: string }>();
  const { data: webhook, isLoading } = useWebhookDetail(id);
  const { data: deliveries = [] } = useWebhookDeliveries(id);
  const testWebhook = useTestWebhook();
  const { canManage } = usePermission();

  if (isLoading) {
    return (
      <div className="space-y-6 p-6 lg:p-8">
        <Skeleton className="h-8 w-48" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-72 w-full lg:w-80" />
          <Skeleton className="h-96 flex-1" />
        </div>
      </div>
    );
  }
  if (!webhook) return null;

  return (
    <DetailPageLayout
      title={webhook.name}
      backTo={ROUTES.integrations}
      actions={
        <Button
          variant="outline"
          onClick={() => testWebhook.mutate(id)}
          disabled={testWebhook.isPending || !canManage}
          title={!canManage ? NO_PERMISSION_HINT : undefined}
        >
          <Send className="h-4 w-4" />
          {testWebhook.isPending ? 'Gönderiliyor…' : 'Test Gönder'}
        </Button>
      }
      sidebar={
        <Card className="gap-0 overflow-hidden p-0">
          <div className="divide-y divide-border/60 px-5 py-1">
            <InfoRow label="URL" value={webhook.url} />
            <InfoRow label="Secret" value={webhook.secret || '—'} />
            <InfoRow label="Durum" value={webhook.isActive ? 'Aktif' : 'Pasif'} />
            <InfoRow label="Kapsam" value={webhook.partnerName ?? 'Global'} />
            <InfoRow label="Oluşturulma" value={formatDateTime(webhook.createdAt)} />
          </div>
          <div className="border-t border-border/60 px-5 py-3">
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Event'ler</p>
            <div className="flex flex-wrap gap-1">
              {webhook.events.map((e) => (
                <Badge key={e} variant="secondary" className="font-mono text-xs">
                  {e}
                </Badge>
              ))}
            </div>
          </div>
        </Card>
      }
    >
      <Card className="p-0">
        <div className="border-b border-border/60 px-6 py-4">
          <h2 className="text-base font-semibold">Teslimat Logları</h2>
        </div>
        <div className="divide-y divide-border/60">
          {deliveries.length === 0 ? (
            <p className="px-6 py-4 text-sm text-muted-foreground">
              Henüz teslimat kaydı yok.
            </p>
          ) : (
            deliveries.map((d) => (
              <div key={d._id} className="flex items-center justify-between px-6 py-3">
                <div className="flex items-center gap-3">
                  <WebhookDeliveryStatusBadge status={d.status} />
                  <span className="font-mono text-xs">{d.event}</span>
                  {d.responseStatus && (
                    <span className="text-xs text-muted-foreground">
                      HTTP {d.responseStatus}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {d.duration != null && (
                    <span className="text-xs text-muted-foreground">{d.duration}ms</span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(d.createdAt)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </DetailPageLayout>
  );
}
