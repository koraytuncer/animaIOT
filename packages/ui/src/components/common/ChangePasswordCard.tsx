import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { z } from 'zod';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, type ChangePasswordInput } from '@repo/types';
import { Button } from '../button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../form';
import { cn } from '../../lib/utils';
import { PasswordInput } from './PasswordInput';

interface ChangePasswordValues extends ChangePasswordInput {
  confirmPassword: string;
}

interface ChangePasswordCardProps {
  loading?: boolean;
  /** Başarıyla tamamlanınca form temizlenir; hata durumunda girilen değerler korunur. */
  onSubmit: (input: ChangePasswordInput) => Promise<unknown>;
  className?: string;
}

/**
 * Parola değiştirme kartı — web (bireysel + partner) ve admin hesap ekranlarında ortak.
 * Parola sınırları backend ile aynı kaynaktan (`@repo/types`) gelir. Metinler, kullanan
 * uygulamanın varsayılan i18n namespace'indeki `changePassword.*` anahtarlarından okunur.
 */
export function ChangePasswordCard({ loading, onSubmit, className }: ChangePasswordCardProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, { error: () => t('changePassword.currentRequired') }),
          newPassword: z
            .string()
            .min(PASSWORD_MIN_LENGTH, {
              error: () => t('changePassword.minLength', { count: PASSWORD_MIN_LENGTH }),
            })
            .max(PASSWORD_MAX_LENGTH, {
              error: () => t('changePassword.maxLength', { count: PASSWORD_MAX_LENGTH }),
            }),
          confirmPassword: z.string(),
        })
        .superRefine((values, ctx) => {
          if (values.newPassword !== values.confirmPassword) {
            ctx.addIssue({
              code: 'custom',
              path: ['confirmPassword'],
              message: t('changePassword.mismatch'),
            });
          }
          if (values.newPassword && values.newPassword === values.currentPassword) {
            ctx.addIssue({
              code: 'custom',
              path: ['newPassword'],
              message: t('changePassword.sameAsCurrent'),
            });
          }
        }),
    [t],
  );

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  async function handleSubmit({ currentPassword, newPassword }: ChangePasswordValues) {
    try {
      await onSubmit({ currentPassword, newPassword });
      form.reset();
    } catch {
      // Hata bildirimi HTTP katmanında gösterilir; değerler düzeltilebilsin diye korunur.
    }
  }

  return (
    <Card className={cn('gap-0 py-0', className)}>
      <CardHeader className="border-b border-border/60 px-6 py-5">
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="size-4" />
          {t('changePassword.title')}
        </CardTitle>
        <CardDescription>{t('changePassword.description')}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} noValidate>
          <CardContent className="grid gap-x-6 gap-y-5 px-6 py-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>{t('changePassword.current')}</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="current-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('changePassword.new')}</FormLabel>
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
                  <FormLabel>{t('changePassword.confirm')}</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <div className="flex justify-end border-t border-border/60 bg-muted/20 px-6 py-4">
            <Button type="submit" loading={loading}>
              {t('changePassword.submit')}
            </Button>
          </div>
        </form>
      </Form>
    </Card>
  );
}
