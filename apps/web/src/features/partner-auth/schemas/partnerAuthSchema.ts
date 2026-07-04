import { z } from 'zod';
import i18n from '@/core/i18n';

export const partnerLoginSchema = z.object({
  email: z.email({ error: () => i18n.t('partner:auth.validation.validEmail') }),
  password: z.string().min(1, { error: () => i18n.t('partner:auth.validation.passwordRequired') }),
});

export type PartnerLoginInput = z.infer<typeof partnerLoginSchema>;
