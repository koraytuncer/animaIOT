import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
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
  PageHeader,
  Skeleton,
} from '@repo/ui';
import { useFirmaAlarmRule, useResetFirmaAlarmRule, useUpdateFirmaAlarmRule } from '../hooks/useFirmaAlarmRules';
import { firmaAlarmRuleSchema, type FirmaAlarmRuleInput } from '../schemas/alarmRuleSchema';

/** Sayısal eşik alanları — label key'i ile form alanı eşleşmesi. */
const NUMBER_FIELDS = [
  { name: 'thresholds.bodyTemperatureMin', labelKey: 'alarmRules.bodyTemperatureMin', step: '0.1' },
  { name: 'thresholds.bodyTemperatureMax', labelKey: 'alarmRules.bodyTemperatureMax', step: '0.1' },
  { name: 'thresholds.heartRateMin', labelKey: 'alarmRules.heartRateMin' },
  { name: 'thresholds.heartRateMax', labelKey: 'alarmRules.heartRateMax' },
  { name: 'thresholds.batteryMin', labelKey: 'alarmRules.batteryMin', min: 0, max: 100 },
] as const;

function FormSkeleton() {
  return (
    <div className="p-6 lg:p-8">
      <Skeleton className="mb-6 h-8 w-48" />
      <Skeleton className="h-[380px] w-full" />
    </div>
  );
}

export function FirmaAlarmRulesContainer() {
  const { t } = useTranslation('firma');
  const { data: rule, isLoading } = useFirmaAlarmRule();
  const updateMutation = useUpdateFirmaAlarmRule();
  const resetMutation = useResetFirmaAlarmRule();

  const form = useForm<FirmaAlarmRuleInput>({
    resolver: zodResolver(firmaAlarmRuleSchema),
  });

  useEffect(() => {
    if (rule) {
      form.reset({ thresholds: rule.thresholds, enabled: rule.enabled });
    }
  }, [rule, form]);

  if (isLoading || !rule) return <FormSkeleton />;

  function handleSubmit(values: FirmaAlarmRuleInput) {
    updateMutation.mutate(values);
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader title={t('alarmRules.title')} description={t('alarmRules.subtitle')} />

      {rule.inherited && (
        <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-info/30 bg-info/10 px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="text-sm">{t('alarmRules.inheritedHint')}</p>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <Card className="gap-0 py-0">
            <CardHeader className="border-b border-border/60 px-6 py-5">
              <CardTitle className="text-base">{t('alarmRules.cardTitle')}</CardTitle>
              <CardDescription>{t('alarmRules.cardDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="px-6 py-6">
              <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {NUMBER_FIELDS.map((f) => (
                  <FormField
                    key={f.name}
                    control={form.control}
                    name={f.name}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t(f.labelKey)}</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step={'step' in f ? f.step : undefined}
                            min={'min' in f ? f.min : undefined}
                            max={'max' in f ? f.max : undefined}
                            {...field}
                            onChange={(e) => field.onChange(e.target.valueAsNumber)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
                <FormField
                  control={form.control}
                  name="thresholds.coverOpenAlert"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>{t('alarmRules.coverOpenAlert')}</FormLabel>
                        <p className="text-xs text-muted-foreground">
                          {t('alarmRules.coverOpenAlertHint')}
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="enabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>{t('alarmRules.enabled')}</FormLabel>
                        <p className="text-xs text-muted-foreground">
                          {t('alarmRules.enabledHint')}
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <div className="flex justify-end gap-3 border-t border-border/60 bg-muted/20 px-6 py-4">
              {!rule.inherited && (
                <Button
                  type="button"
                  variant="outline"
                  loading={resetMutation.isPending}
                  onClick={() => resetMutation.mutate()}
                >
                  {t('alarmRules.reset')}
                </Button>
              )}
              <Button type="submit" loading={updateMutation.isPending}>
                {t('alarmRules.save')}
              </Button>
            </div>
          </Card>
        </form>
      </Form>
    </div>
  );
}
