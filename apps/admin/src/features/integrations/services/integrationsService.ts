import { WEBHOOK_DELIVERIES_DEFAULT_LIMIT, WEBHOOK_DELIVERIES_MAX_LIMIT } from '@repo/types';
import { http } from '@/core/api/http';
import type { Webhook, WebhookDelivery } from '../types/integrationTypes';
import type { WebhookCreateInput, WebhookUpdateInput } from '../schemas/integrationSchema';

export const integrationsService = {
  getAll: async (signal?: AbortSignal): Promise<Webhook[]> => {
    const { data } = await http.get<Webhook[]>('/admin/webhooks', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<Webhook> => {
    const { data } = await http.get<Webhook>(`/admin/webhooks/${id}`, { signal });
    return data;
  },

  create: async (input: WebhookCreateInput): Promise<Webhook> => {
    const { data } = await http.post<Webhook>('/admin/webhooks', input);
    return data;
  },

  update: async (id: string, input: WebhookUpdateInput): Promise<Webhook> => {
    const { data } = await http.put<Webhook>(`/admin/webhooks/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/webhooks/${id}`);
  },

  /** En yeni teslimatlar — `limit` sunucuda en fazla WEBHOOK_DELIVERIES_MAX_LIMIT ile sınırlanır. */
  getDeliveries: async (
    webhookId: string,
    limit: number = WEBHOOK_DELIVERIES_DEFAULT_LIMIT,
    signal?: AbortSignal,
  ): Promise<WebhookDelivery[]> => {
    const { data } = await http.get<WebhookDelivery[]>(
      `/admin/webhooks/${webhookId}/deliveries`,
      { signal, params: { limit: Math.min(limit, WEBHOOK_DELIVERIES_MAX_LIMIT) } },
    );
    return data;
  },

  testWebhook: async (webhookId: string): Promise<void> => {
    await http.post(`/admin/webhooks/${webhookId}/test`);
  },
};
