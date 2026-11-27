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
import { loginSchema, type LoginInput } from '../schemas/authSchema';

interface LoginFormProps {
  loading?: boolean;
  onSubmit: (input: LoginInput) => void;
  /** Parola etiketinin yanında gösterilir (ör. "Şifremi unuttum" bağlantısı). */
  passwordAction?: ReactNode;
}

export function LoginForm({ loading, onSubmit, passwordAction }: LoginFormProps) {
  const { t } = useTranslation('auth');
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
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
              <FormLabel>{t('login.email')}</FormLabel>
              <FormControl>
                <Input type="email" placeholder={t('login.emailPlaceholder')} {...field} />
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
                <FormLabel>{t('login.password')}</FormLabel>
                {passwordAction}
              </div>
              <FormControl>
                <PasswordInput placeholder={t('login.passwordPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" loading={loading}>
          {t('login.submit')}
        </Button>
      </form>
    </Form>
  );
}
