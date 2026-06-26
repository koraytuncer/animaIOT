import { zodResolver } from '@hookform/resolvers/zod';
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
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { systemSettingsSchema, type SystemSettingsInput } from '../schemas/settingsSchema';
import type { SystemSettings } from '../types/settingsTypes';

interface GeneralSettingsFormProps {
  settings?: SystemSettings;
  loading?: boolean;
  onSubmit: (values: SystemSettingsInput) => void;
}

const DEFAULTS: SystemSettingsInput = {
  defaultIntervalSec: 3600,
  alarmThresholds: {
    temperatureMin: -10,
    temperatureMax: 45,
    humidityMin: 20,
    humidityMax: 80,
    batteryMin: 15,
  },
  maintenanceMode: false,
  maxDevicesPerFirm: 100,
  sessionTimeoutMinutes: 60,
};

export function GeneralSettingsForm({ settings, loading, onSubmit }: GeneralSettingsFormProps) {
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
                name="defaultIntervalSec"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Varsayilan Gonderim Araligi (sn)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={60}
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
                name="maxDevicesPerFirm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Firma Basina Maks. Cihaz</FormLabel>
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
              <FormField
                control={form.control}
                name="maintenanceMode"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 self-end pb-2.5">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="!mt-0">Bakim Modu</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <h3 className="text-sm font-semibold">Alarm Esik Degerleri</h3>
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="alarmThresholds.temperatureMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min. Sicaklik (C)</FormLabel>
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
                name="alarmThresholds.temperatureMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maks. Sicaklik (C)</FormLabel>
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
                name="alarmThresholds.humidityMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min. Nem (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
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
                name="alarmThresholds.humidityMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maks. Nem (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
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
                name="alarmThresholds.batteryMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min. Pil Seviyesi (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        max={100}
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
              <Button type="submit" disabled={loading}>
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
