import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { CalendarIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { getDateLocale } from '@/core/i18n/dateLocale';
import type { DateRange } from 'react-day-picker';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useAnimalHistory } from '../hooks/useAnimals';
import type { AnimalHistoryPoint } from '../types/animalDetailTypes';

type MetricKey = keyof Omit<AnimalHistoryPoint, 'date'>;
type MetricSelection = MetricKey | 'all';

const GREEN = '#16a34a';

const METRIC_COLORS: Record<MetricKey, string> = {
  animalActivity: GREEN,
  bodyTemperature: '#ea580c',
  heartRate: '#dc2626',
  bloodOxygen: '#2563eb',
  breedingActivity: '#9333ea',
};

const METRIC_LABEL_KEYS: Record<MetricKey, string> = {
  animalActivity: 'telemetry.animalActivity',
  bodyTemperature: 'telemetry.bodyTemperature',
  heartRate: 'telemetry.heartRate',
  bloodOxygen: 'telemetry.bloodOxygen',
  breedingActivity: 'telemetry.breedingActivity',
};

const METRIC_KEYS = Object.keys(METRIC_COLORS) as MetricKey[];

const PRESET_ITEMS = [
  { value: '7', key: 'telemetry.7d' },
  { value: '30', key: 'telemetry.30d' },
  { value: '90', key: 'telemetry.90d' },
  { value: '365', key: 'telemetry.365d' },
] as const;

function toApiDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

function presetRange(days: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  return { from: toApiDate(from), to: toApiDate(to) };
}

export function TelemetryHistoryChart({
  animalId,
  className,
}: {
  animalId: string;
  className?: string;
}) {
  const { t } = useTranslation('animals');
  const [metric, setMetric] = useState<MetricSelection>('all');
  const [preset, setPreset] = useState<string>('30');
  const [range, setRange] = useState<DateRange | undefined>();

  const { from, to } = useMemo(() => {
    if (range?.from && range?.to) {
      return { from: toApiDate(range.from), to: toApiDate(range.to) };
    }
    return presetRange(Number(preset));
  }, [preset, range]);

  const { data: history = [], isLoading } = useAnimalHistory(animalId, from, to);

  const shownMetrics: MetricKey[] = metric === 'all' ? METRIC_KEYS : [metric];

  const chartConfig = Object.fromEntries(
    shownMetrics.map((key) => [
      key,
      { label: t(METRIC_LABEL_KEYS[key]), color: METRIC_COLORS[key] },
    ]),
  ) satisfies ChartConfig;

  const rangeLabel =
    range?.from && range?.to
      ? `${format(range.from, 'd MMM', { locale: getDateLocale() })} - ${format(range.to, 'd MMM', { locale: getDateLocale() })}`
      : t('telemetry.dateRange');

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <CardTitle className="text-base">{t('telemetry.chartTitle')}</CardTitle>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <Select
            value={metric}
            onValueChange={(v) => setMetric(v as MetricSelection)}
          >
            <SelectTrigger size="sm" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('telemetry.all')}</SelectItem>
              {METRIC_KEYS.map((key) => (
                <SelectItem key={key} value={key}>
                  {t(METRIC_LABEL_KEYS[key])}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <ToggleGroup
            type="single"
            value={range?.from ? '' : preset}
            onValueChange={(v) => {
              if (v) {
                setPreset(v);
                setRange(undefined);
              }
            }}
            variant="outline"
            size="sm"
          >
            {PRESET_ITEMS.map((p) => (
              <ToggleGroupItem key={p.value} value={p.value} className="px-3">
                {t(p.key)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  'gap-2',
                  range?.from && 'border-ring text-foreground',
                )}
              >
                <CalendarIcon className="h-4 w-4" />
                {rangeLabel}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                locale={getDateLocale()}
                numberOfMonths={2}
                selected={range}
                onSelect={setRange}
                defaultMonth={range?.from}
              />
            </PopoverContent>
          </Popover>
        </div>
      </CardHeader>

      <CardContent className="flex-1 px-2 sm:px-6">
        {isLoading ? (
          <Skeleton className="h-full min-h-[300px] w-full" />
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-full min-h-[300px] w-full"
          >
            <AreaChart data={history}>
              <defs>
                {shownMetrics.map((key) => (
                  <linearGradient
                    key={key}
                    id={`fill-${key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={METRIC_COLORS[key]} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={METRIC_COLORS[key]} stopOpacity={0.05} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString('tr-TR', {
                    day: 'numeric',
                    month: 'short',
                  })
                }
              />
              <YAxis tickLine={false} axisLine={false} width={36} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(v) =>
                      new Date(v).toLocaleDateString('tr-TR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    }
                    indicator="dot"
                  />
                }
              />
              {metric === 'all' && <ChartLegend content={<ChartLegendContent />} />}
              {shownMetrics.map((key) => (
                <Area
                  key={key}
                  dataKey={key}
                  type="monotone"
                  fill={`url(#fill-${key})`}
                  fillOpacity={metric === 'all' ? 0.1 : 1}
                  stroke={METRIC_COLORS[key]}
                  strokeWidth={1.5}
                />
              ))}
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
