import { z } from 'zod';
import { TICKET_STATUS_VALUES, TICKET_PRIORITY_VALUES } from '@repo/types';

// Tüm alanlar opsiyonel — yanıt, durum ve öncelik bağımsız güncellenebilir
export const ticketRespondSchema = z.object({
  adminResponse: z.string().optional(),
  status: z.enum(TICKET_STATUS_VALUES).optional(),
  priority: z.enum(TICKET_PRIORITY_VALUES).optional(),
});

export type TicketRespondInput = z.infer<typeof ticketRespondSchema>;
