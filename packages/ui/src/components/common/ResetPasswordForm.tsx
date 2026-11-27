import { useMemo, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, type ResetPasswordInput } from '@repo/types';
import { Button } from '../button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../form';
import { PasswordInput } from './PasswordInput';

interface ResetPasswordValues {
  password: string;
  confirmPassword: string;
}

interface ResetPasswordFormProps {
  /** E-postadaki bağlantıdan gelen token; yoksa form yerine "geçersiz bağlantı" uyarısı çizilir. */
  token: string | null;
  loading?: boolean;
  /** Başarıda çağıran yönlendirir; hata (ör. süresi dolmuş token) HTTP katmanında bildirilir. */
  onSubmit: (input: ResetPasswordInput) => Promise<unknown>;
  /** Yeni bağlantı isteme sayfasına giden eylem — token yoksa uyarının altında gösterilir. */
  requestNewLink: ReactNode;
  /** Formun altındaki satır (ör. "Girişe dön" bağlantısı). */
  footer?: ReactNode;
}

/**
 * Yeni parola belirleme formu (e-postadaki sıfırlama bağlantısının açtığı sayfa) — web (bireysel +
 * partner) ve admin'de ortak. Parola sınırları backend ile aynı kaynaktan (`@repo/types`) gelir.
 * Metinler `resetPassword.*`; uzunluk/eşleşme hataları `changePassword.*` anahtarlarındandır.
 */
export function ResetPasswordForm({
  token,
  loading,
  onSubmit,
  requestNewLink,
  footer,
}: ResetPasswordFormProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z
        .object({
          password: z
            .string()
            .min(PASSWORD_MIN_LENGTH, {
              error: () => t('changePassword.minLength', { count: PASSWORD_MIN_LENGTH }),
            })
            .max(PASSWORD_MAX_LENGTH, {
              error: () => t('changePassword.maxLength', { count: PASSWORD_MAX_LENGTH }),
            }),
          confirmPassword: z.string(),
        })
        .refine((values) => values.password === values.confirmPassword, {
          path: ['confirmPassword'],
          error: () => t('changePassword.mismatch'),
        }),
    [t],
  );

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (!token) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{t('resetPassword.missingToken')}</p>
        {requestNewLink}
        {footer}
      </div>
    );
  }

  async function handleSubmit({ password }: ResetPasswordValues) {
    try {
      await onSubmit({ token: token!, password });
    } catch {
      // Hata bildirimi HTTP katmanında gösterilir; girilen değerler korunur.
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4" noValidate>
        <p className="text-sm text-muted-foreground">
          {t('resetPassword.description', { count: PASSWORD_MIN_LENGTH })}
        </p>
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('resetPassword.new')}</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('resetPassword.confirm')}</FormLabel>
              <FormControl>
                <PasswordInput autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" loading={loading}>
          {t('resetPassword.submit')}
        </Button>
        {footer}
      </form>
    </Form>
  );
}
