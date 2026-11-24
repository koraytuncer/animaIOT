export type { WebhookDelivery } from '@repo/types';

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
