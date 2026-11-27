import { useMemo, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { z } from 'zod';
import type { ForgotPasswordInput } from '@repo/types';
import { Button } from '../button';
import { Input } from '../input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../form';

interface ForgotPasswordFormProps {
  loading?: boolean;
  /** Başarıyla dönerse "bağlantı gönderildi" durumu gösterilir; hata durumunda form korunur. */
  onSubmit: (input: ForgotPasswordInput) => Promise<unknown>;
  /** Formun altındaki satır (ör. "Girişe dön" bağlantısı). */
  footer?: ReactNode;
}

/**
 * "Şifremi unuttum" formu — web (bireysel + partner) ve admin giriş akışlarında ortak.
 * Backend hesabın varlığını açık etmediği için onay metni de geneldir. Metinler, kullanan
 * uygulamanın varsayılan i18n namespace'indeki `forgotPassword.*` anahtarlarından okunur.
 */
export function ForgotPasswordForm({ loading, onSubmit, footer }: ForgotPasswordFormProps) {
  const { t } = useTranslation();
  const [sent, setSent] = useState(false);

  const schema = useMemo(
    () => z.object({ email: z.email({ error: () => t('forgotPassword.validEmail') }) }),
    [t],
  );

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  async function handleSubmit(values: ForgotPasswordInput) {
    try {
      await onSubmit({ email: values.email.trim() });
      setSent(true);
    } catch {
      // Hata bildirimi HTTP katmanında gösterilir (ör. hız sınırı); adres düzeltilebilsin diye korunur.
    }
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
          <div className="space-y-1">
            <p className="text-sm font-medium">{t('forgotPassword.sentTitle')}</p>
            <p className="text-sm text-muted-foreground">{t('forgotPassword.sentDescription')}</p>
          </div>
        </div>
        <Button type="button" variant="outline" className="w-full" onClick={() => setSent(false)}>
          {t('forgotPassword.tryAgain')}
        </Button>
        {footer}
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4" noValidate>
        <p className="text-sm text-muted-foreground">{t('forgotPassword.description')}</p>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('forgotPassword.email')}</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder={t('forgotPassword.emailPlaceholder')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" loading={loading}>
          {t('forgotPassword.submit')}
        </Button>
        {footer}
      </form>
    </Form>
  );
}
