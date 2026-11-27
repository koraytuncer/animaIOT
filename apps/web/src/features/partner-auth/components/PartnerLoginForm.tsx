import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Input,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  PasswordInput,
} from '@repo/ui';
import { partnerLoginSchema, type PartnerLoginInput } from '../schemas/partnerAuthSchema';

interface PartnerLoginFormProps {
  loading?: boolean;
  onSubmit: (input: PartnerLoginInput) => void;
  /** Parola etiketinin yanında gösterilir (ör. "Şifremi unuttum" bağlantısı). */
  passwordAction?: ReactNode;
}

export function PartnerLoginForm({ loading, onSubmit, passwordAction }: PartnerLoginFormProps) {
  const { t } = useTranslation('partner');
  const form = useForm<PartnerLoginInput>({
    resolver: zodResolver(partnerLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('auth.email')}</FormLabel>
              <FormControl>
                <Input type="email" placeholder={t('auth.emailPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between gap-2">
                <FormLabel>{t('auth.password')}</FormLabel>
                {passwordAction}
              </div>
              <FormControl>
                <PasswordInput placeholder={t('auth.passwordPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" loading={loading}>
          {t('auth.loginSubmit')}
        </Button>
      </form>
    </Form>
  );
}
