import { z } from 'zod';
import { TICKET_PRIORITY_VALUES } from '@repo/types';
import i18n from '@/core/i18n';

export const createTicketSchema = z.object({
  subject: z.string().trim().min(1, {
    error: () => i18n.t('tickets:subjectRequired'),
  }),
  message: z.string().trim().min(1, {
    error: () => i18n.t('tickets:messageRequired'),
  }),
  deviceId: z.string().optional(),
  priority: z.enum(TICKET_PRIORITY_VALUES).optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
