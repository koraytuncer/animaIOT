import { z } from 'zod';

export const webhookCreateSchema = z.object({
  name: z.string().min(1, 'Webhook adı zorunlu'),
  url: z.string().url('Geçerli bir URL girin'),
  events: z.array(z.string()).min(1, 'En az bir event seçin'),
  isActive: z.boolean().default(true),
});

export type WebhookCreateInput = z.infer<typeof webhookCreateSchema>;

export const webhookUpdateSchema = webhookCreateSchema.partial();

export type WebhookUpdateInput = z.infer<typeof webhookUpdateSchema>;
