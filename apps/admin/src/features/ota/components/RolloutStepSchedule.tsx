import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import { RolloutScheduleType } from '@repo/types';
import {
  cn,
  DatePicker,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  toApiDate,
} from '@repo/ui';
import { tr } from 'date-fns/locale/tr';
import { useFormContext } from 'react-hook-form';
import { ROLLOUT_COPY } from '@/lib/adminCopy';

export function RolloutStepSchedule() {
  const form = useFormContext<FirmwareRolloutInput>();
  const watchedScheduleType = form.watch('scheduleType');
  const scheduleOptions = [
    { value: RolloutScheduleType.Immediate, ...ROLLOUT_COPY.scheduleStep.immediate },
    { value: RolloutScheduleType.Scheduled, ...ROLLOUT_COPY.scheduleStep.scheduled },
  ] as const;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{ROLLOUT_COPY.scheduleStep.hint}</p>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {ROLLOUT_COPY.scheduleStep.timing}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {scheduleOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => form.setValue('scheduleType', opt.value)}
                className={cn(
                  'flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all hover:bg-accent',
                  watchedScheduleType === opt.value
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border',
                )}
              >
                <span
                  className={cn(
                    'text-sm font-medium',
                    watchedScheduleType === opt.value && 'text-primary',
                  )}
                >
                  {opt.label}
                </span>
                <p className="text-xs text-muted-foreground">{opt.desc}</p>
              </button>
            ))}
          </div>

          {watchedScheduleType === RolloutScheduleType.Scheduled && (
            <div className="pt-1">
              <FormField
                control={form.control}
                name="scheduledAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{ROLLOUT_COPY.scheduleStep.startTime}</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <DatePicker
                            value={field.value ? field.value.split('T')[0] : ''}
                            onChange={(dateStr) => {
                              const timeStr =
                                field.value && field.value.includes('T')
                                  ? field.value.split('T')[1]
                                  : '12:00';
                              field.onChange(dateStr ? `${dateStr}T${timeStr}` : '');
                            }}
                            locale={tr}
                          />
                        </div>
                        <div className="w-28">
                          <Input
                            type="time"
                            className="h-10"
                            value={
                              field.value && field.value.includes('T')
                                ? field.value.split('T')[1].substring(0, 5)
                                : '12:00'
                            }
                            onChange={(e) => {
                              const dateStr = field.value
                                ? field.value.split('T')[0]
                                : toApiDate(new Date());
                              const timeStr = e.target.value || '12:00';
                              field.onChange(`${dateStr}T${timeStr}`);
                            }}
                          />
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {ROLLOUT_COPY.scheduleStep.extraOptions}
          </p>
          <FormField
            control={form.control}
            name="percentage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{ROLLOUT_COPY.scheduleStep.percentageLabel}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    placeholder={ROLLOUT_COPY.scheduleStep.percentagePlaceholder}
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) =>
                      field.onChange(e.target.value ? Number(e.target.value) : undefined)
                    }
                  />
                </FormControl>
                <FormMessage />
                <p className="text-[11px] text-muted-foreground">
                  {ROLLOUT_COPY.scheduleStep.percentageHint}
                </p>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="failureThresholdPercent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{ROLLOUT_COPY.scheduleStep.thresholdLabel}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    placeholder={ROLLOUT_COPY.scheduleStep.thresholdPlaceholder}
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) =>
                      field.onChange(e.target.value ? Number(e.target.value) : undefined)
                    }
                  />
                </FormControl>
                <FormMessage />
                <p className="text-[11px] text-muted-foreground">
                  {ROLLOUT_COPY.scheduleStep.thresholdHint}
                </p>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
