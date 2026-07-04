import { z } from 'zod';
import { TICKET_PRIORITY_VALUES } from '@repo/types';
import i18n from '@/core/i18n';

export const createTicketSchema = z.object({
  subject: z.string().min(1, {
    error: () => i18n.t('tickets:subjectRequired', { defaultValue: 'Konu gerekli' }),
  }),
  message: z.string().min(1, {
    error: () => i18n.t('tickets:messageRequired', { defaultValue: 'Mesaj gerekli' }),
  }),
  deviceId: z.string().optional(),
  priority: z.enum(TICKET_PRIORITY_VALUES as [string, ...string[]]).optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
