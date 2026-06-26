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

  getDeliveries: async (webhookId: string, signal?: AbortSignal): Promise<WebhookDelivery[]> => {
    const { data } = await http.get<WebhookDelivery[]>(
      `/admin/webhooks/${webhookId}/deliveries`,
      { signal },
    );
    return data;
  },

  testWebhook: async (webhookId: string): Promise<void> => {
    await http.post(`/admin/webhooks/${webhookId}/test`);
  },
};
