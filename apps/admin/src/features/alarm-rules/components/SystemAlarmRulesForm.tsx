import { zodResolver } from '@hookform/resolvers/zod';
import { NO_PERMISSION_HINT } from '@/hooks/usePermission';
import {
    Button,
    Card,
    CardContent,
    CardDescription,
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
import { systemAlarmRuleSchema, type SystemAlarmRuleInput } from '../schemas/alarmRulesSchema';
import type { SystemAlarmRule } from '../types/alarmRulesTypes';

interface SystemAlarmRulesFormProps {
  rule?: SystemAlarmRule;
  loading?: boolean;
  /** true ise form salt okunur: kaydetme pasif (yetkisi olmayan roller). */
  readOnly?: boolean;
  onSubmit: (values: SystemAlarmRuleInput) => void;
}

const DEFAULTS: SystemAlarmRuleInput = {
  thresholds: {
    bodyTemperatureMin: 37.0,
    bodyTemperatureMax: 39.7,
    heartRateMin: 48,
    heartRateMax: 100,
    batteryMin: 15,
    coverOpenAlert: true,
  },
  enabled: true,
};

export function SystemAlarmRulesForm({ rule, loading, readOnly, onSubmit }: SystemAlarmRulesFormProps) {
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
        <CardTitle>Varsayılan Alarm Kuralları</CardTitle>
        <CardDescription>
          Sistem geneli fabrika ayarıdır: cihaz, çiftlik veya partner özel kuralı yoksa bu
          eşikler uygulanır. Partnerler kendi varsayılanlarını partner panelinden yönetir.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="thresholds.bodyTemperatureMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min. Vücut Sıcaklığı (°C)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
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
                name="thresholds.bodyTemperatureMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maks. Vücut Sıcaklığı (°C)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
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
                name="thresholds.heartRateMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min. Nabız (bpm)</FormLabel>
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
                name="thresholds.heartRateMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maks. Nabız (bpm)</FormLabel>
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
              <FormField
                control={form.control}
                name="thresholds.coverOpenAlert"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Kapak Açık Alarmı</FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Cihaz kapağı açıldığında alarm tetiklensin
                      </p>
                    </div>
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
