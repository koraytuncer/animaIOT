import { z } from 'zod';
import { TICKET_STATUS_VALUES, TICKET_PRIORITY_VALUES } from '@repo/types';

export const ticketRespondSchema = z.object({
  adminResponse: z.string().min(1, 'Yanıt zorunlu'),
  status: z.enum(TICKET_STATUS_VALUES as [string, ...string[]]).optional(),
  priority: z.enum(TICKET_PRIORITY_VALUES as [string, ...string[]]).optional(),
});

export type TicketRespondInput = z.infer<typeof ticketRespondSchema>;
