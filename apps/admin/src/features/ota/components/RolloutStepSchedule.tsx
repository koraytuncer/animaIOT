import type { FirmwareRolloutInput } from '@/features/firmware/schemas/firmwareSchema';
import type { FirmwareVersion } from '@/features/firmware/types/firmwareTypes';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toApiDate,
} from '@repo/ui';
import { tr } from 'date-fns/locale/tr';
import { useFormContext } from 'react-hook-form';
import { ROLLOUT_COPY } from '@/lib/adminCopy';

/** Radix Select boş değer kabul etmez — "önceki sürüm" seçeneği bu değerle temsil edilir. */
const PREVIOUS_VERSION_VALUE = '__previous__';

interface RolloutStepScheduleProps {
  /** Dağıtılan sürümle aynı donanımı destekleyen diğer sürümler. */
  rollbackOptions: FirmwareVersion[];
}

export function RolloutStepSchedule({ rollbackOptions }: RolloutStepScheduleProps) {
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

          <FormField
            control={form.control}
            name="rollbackFirmwareId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{ROLLOUT_COPY.scheduleStep.rollbackLabel}</FormLabel>
                <Select
                  value={field.value ?? PREVIOUS_VERSION_VALUE}
                  onValueChange={(value) =>
                    field.onChange(value === PREVIOUS_VERSION_VALUE ? undefined : value)
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={PREVIOUS_VERSION_VALUE}>
                      {ROLLOUT_COPY.scheduleStep.rollbackPrevious}
                    </SelectItem>
                    {rollbackOptions.map((firmware) => (
                      <SelectItem key={firmware._id} value={firmware._id}>
                        v{firmware.version} · {firmware.hardwareType}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
                <p className="text-[11px] text-muted-foreground">
                  {rollbackOptions.length === 0
                    ? ROLLOUT_COPY.scheduleStep.rollbackEmpty
                    : ROLLOUT_COPY.scheduleStep.rollbackHint}
                </p>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  );
}
