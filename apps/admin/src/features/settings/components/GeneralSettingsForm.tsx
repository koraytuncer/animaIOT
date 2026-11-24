import { zodResolver } from '@hookform/resolvers/zod';
import { NO_PERMISSION_HINT } from '@/hooks/usePermission';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { systemSettingsSchema, type SystemSettingsInput } from '../schemas/settingsSchema';
import type { SystemSettings } from '../types/settingsTypes';

interface GeneralSettingsFormProps {
  settings?: SystemSettings;
  loading?: boolean;
  /** true ise form salt okunur: kaydetme pasif (yetkisi olmayan roller). */
  readOnly?: boolean;
  onSubmit: (values: SystemSettingsInput) => void;
}

const DEFAULTS: SystemSettingsInput = {
  maxDevicesPerPartner: 100,
  sessionTimeoutMinutes: 60,
};

export function GeneralSettingsForm({ settings, loading, readOnly, onSubmit }: GeneralSettingsFormProps) {
  const form = useForm<SystemSettingsInput>({
    resolver: zodResolver(systemSettingsSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (settings) form.reset(settings);
  }, [settings, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Genel Ayarlar</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="maxDevicesPerPartner"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Partner Basina Maks. Cihaz</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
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
                name="sessionTimeoutMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Oturum Zaman Asimi (dk)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={5}
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end">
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
