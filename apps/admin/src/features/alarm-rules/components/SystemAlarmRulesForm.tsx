import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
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
import { systemAlarmRuleSchema, type SystemAlarmRuleInput } from '../schemas/alarmRulesSchema';
import type { SystemAlarmRule } from '../types/alarmRulesTypes';

interface SystemAlarmRulesFormProps {
  rule?: SystemAlarmRule;
  loading?: boolean;
  onSubmit: (values: SystemAlarmRuleInput) => void;
}

const DEFAULTS: SystemAlarmRuleInput = {
  thresholds: {
    temperatureMin: -10,
    temperatureMax: 45,
    humidityMin: 20,
    humidityMax: 80,
    batteryMin: 15,
  },
  enabled: true,
};

export function SystemAlarmRulesForm({ rule, loading, onSubmit }: SystemAlarmRulesFormProps) {
  const form = useForm<SystemAlarmRuleInput>({
    resolver: zodResolver(systemAlarmRuleSchema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (rule) {
      form.reset({
        thresholds: rule.thresholds,
        enabled: rule.enabled,
      });
    }
  }, [rule, form]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Varsayilan Alarm Kurallari</CardTitle>
        <CardDescription>
          Farm veya cihaz ozel kurali yoksa bu esikler uygulanir. Ileride ciftlik ve cihaz
          bazinda ozellestirme eklenecek.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="thresholds.temperatureMin"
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
                name="thresholds.temperatureMax"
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
                name="thresholds.humidityMin"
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
                name="thresholds.humidityMax"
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
                name="thresholds.batteryMin"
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
              <Button type="submit" loading={loading}>
                Kaydet
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
