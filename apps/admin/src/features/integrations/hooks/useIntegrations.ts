import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { integrationsService } from '../services/integrationsService';
import type { WebhookCreateInput, WebhookUpdateInput } from '../schemas/integrationSchema';

export const WEBHOOKS_KEY = ['admin', 'webhooks'] as const;

export function webhookDetailKey(id: string) {
  return [...WEBHOOKS_KEY, id] as const;
}

export function webhookDeliveriesKey(id: string) {
  return [...WEBHOOKS_KEY, id, 'deliveries'] as const;
}

export function useWebhooks() {
  return useQuery({
    queryKey: WEBHOOKS_KEY,
    queryFn: ({ signal }) => integrationsService.getAll(signal),
  });
}

export function useWebhookDetail(id: string) {
  return useQuery({
    queryKey: webhookDetailKey(id),
    queryFn: ({ signal }) => integrationsService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreateWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: WebhookCreateInput) => integrationsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: WEBHOOKS_KEY }),
  });
}

export function useUpdateWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: WebhookUpdateInput }) =>
      integrationsService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: WEBHOOKS_KEY });
      qc.invalidateQueries({ queryKey: webhookDetailKey(id) });
    },
  });
}

export function useDeleteWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => integrationsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: WEBHOOKS_KEY }),
  });
}

export function useWebhookDeliveries(webhookId: string) {
  return useQuery({
    queryKey: webhookDeliveriesKey(webhookId),
    queryFn: ({ signal }) => integrationsService.getDeliveries(webhookId, undefined, signal),
    enabled: !!webhookId,
  });
}

export function useTestWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (webhookId: string) => integrationsService.testWebhook(webhookId),
    onSuccess: (_data, webhookId) => {
      qc.invalidateQueries({ queryKey: webhookDeliveriesKey(webhookId) });
    },
  });
}
