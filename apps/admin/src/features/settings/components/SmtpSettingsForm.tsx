import { zodResolver } from '@hookform/resolvers/zod';
import { NO_PERMISSION_HINT } from '@/hooks/usePermission';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui';
import { Send } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { smtpSettingsSchema, type SmtpSettingsInput } from '../schemas/settingsSchema';
import type { SmtpSettings } from '../types/settingsTypes';

interface SmtpSettingsFormProps {
  settings?: SmtpSettings;
  loading?: boolean;
  testLoading?: boolean;
  /** true ise form salt okunur: kaydetme pasif (yetkisi olmayan roller). */
  readOnly?: boolean;
  onSubmit: (values: SmtpSettingsInput) => void;
  onTest: () => void;
}

const DEFAULTS: SmtpSettingsInput = {
  host: '',
  port: 587,
  secure: true,
  user: '',
  password: '',
  fromAddress: '',
  fromName: '',
};

export function SmtpSettingsForm({
  settings,
  loading,
  testLoading,
  readOnly,
  onSubmit,
  onTest,
}: SmtpSettingsFormProps) {
  const form = useForm<SmtpSettingsInput>({
    resolver: zodResolver(smtpSettingsSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (settings) form.reset({ ...settings, password: '' });
  }, [settings, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>E-posta / SMTP Ayarlari</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="host"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SMTP Sunucu</FormLabel>
                    <FormControl>
                      <Input placeholder="smtp.gmail.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="port"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Port</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="user"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kullanici Adi</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                    <FormLabel>Sifre</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="********"
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fromAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gonderici E-posta</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="noreply@animaiot.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fromName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gonderici Adi</FormLabel>
                    <FormControl>
                      <Input placeholder="AnimaIOT" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="secure"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 self-end pb-2.5">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">SSL/TLS</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onTest} loading={testLoading} disabled={readOnly} loadingText="Gönderiliyor...">
                <Send className="h-4 w-4" />
                Test E-posta Gönder
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={readOnly}
                title={readOnly ? NO_PERMISSION_HINT : undefined}
              >
                Kaydet
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
