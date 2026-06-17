import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { CalendarIcon } from 'lucide-react';
import { tr } from 'date-fns/locale';
import { format } from 'date-fns';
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

const METRICS: Record<MetricKey, { label: string; color: string }> = {
  animalActivity: { label: 'Hayvan Aktivitesi', color: GREEN },
  bodyTemperature: { label: 'Vücut Sıcaklığı', color: '#ea580c' },
  heartRate: { label: 'Nabız', color: '#dc2626' },
  bloodOxygen: { label: 'Kan Oksijen', color: '#2563eb' },
  breedingActivity: { label: 'Aşım Aktivitesi', color: '#9333ea' },
};

const METRIC_KEYS = Object.keys(METRICS) as MetricKey[];

const PRESETS = [
  { value: '7', label: '7 Gün' },
  { value: '30', label: '30 Gün' },
  { value: '90', label: '3 Ay' },
  { value: '365', label: '1 Yıl' },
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
  const [metric, setMetric] = useState<MetricSelection>('all');
  const [preset, setPreset] = useState<string>('30');
  const [range, setRange] = useState<DateRange | undefined>();

  // Aktif tarih aralığı: özel aralık seçiliyse o, değilse preset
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
      { label: METRICS[key].label, color: METRICS[key].color },
    ]),
  ) satisfies ChartConfig;

  const rangeLabel =
    range?.from && range?.to
      ? `${format(range.from, 'd MMM', { locale: tr })} - ${format(range.to, 'd MMM', { locale: tr })}`
      : 'Tarih Aralığı';

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <CardTitle className="text-base">Sağlık Grafiği</CardTitle>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          {/* Metrik seçici */}
          <Select
            value={metric}
            onValueChange={(v) => setMetric(v as MetricSelection)}
          >
            <SelectTrigger size="sm" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tümü</SelectItem>
              {METRIC_KEYS.map((key) => (
                <SelectItem key={key} value={key}>
                  {METRICS[key].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Tarih preset bar */}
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
            {PRESETS.map((p) => (
              <ToggleGroupItem key={p.value} value={p.value} className="px-3">
                {p.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          {/* Özel tarih aralığı */}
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
                locale={tr}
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
                    <stop offset="5%" stopColor={METRICS[key].color} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={METRICS[key].color} stopOpacity={0.05} />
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
                  stroke={METRICS[key].color}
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
