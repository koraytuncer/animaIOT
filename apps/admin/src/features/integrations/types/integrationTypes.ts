import type { WebhookDeliveryStatus } from '@repo/types';

export interface Webhook {
  _id: string;
  name: string;
  url: string;
  secret: string;
  events: string[];
  isActive: boolean;
  partnerId?: string;
  partnerName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WebhookDelivery {
  _id: string;
  webhookId: string;
  event: string;
  url: string;
  requestBody: string;
  responseStatus?: number;
  responseBody?: string;
  status: WebhookDeliveryStatus;
  duration?: number;
  errorMessage?: string;
  createdAt: string;
}
