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
import { firmaLoginSchema, type FirmaLoginInput } from '../schemas/firmaAuthSchema';

interface FirmaLoginFormProps {
  loading?: boolean;
  onSubmit: (input: FirmaLoginInput) => void;
}

export function FirmaLoginForm({ loading, onSubmit }: FirmaLoginFormProps) {
  const { t } = useTranslation('firma');
  const form = useForm<FirmaLoginInput>({
    resolver: zodResolver(firmaLoginSchema),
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
              <FormLabel>{t('auth.password')}</FormLabel>
              <FormControl>
                <PasswordInput placeholder={t('auth.passwordPlaceholder')} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t('auth.loginSubmitting') : t('auth.loginSubmit')}
        </Button>
      </form>
    </Form>
  );
}
