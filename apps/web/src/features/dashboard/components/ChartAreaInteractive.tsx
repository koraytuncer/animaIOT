import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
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
import type { Animal } from '@/features/animals/types/animalTypes';
import { useTelemetryHistory } from '@/features/telemetry/hooks/useTelemetry';
import type { Telemetry } from '@/features/telemetry/types/telemetryTypes';
import { useIsMobile } from '@/hooks/use-mobile';

const chartConfig = {
  heartRate: {
    label: 'Nabız',
    color: 'var(--chart-1)',
  },
  activity: {
    label: 'Aktivite',
    color: 'var(--chart-2)',
  },
} satisfies ChartConfig;

type TimeRange = '90d' | '30d' | '7d';

function aggregateByDay(history: Telemetry[]) {
  const buckets = new Map<string, { heartRate: number[]; activity: number[] }>();

  for (const entry of history) {
    const day = entry.timestamp.slice(0, 10);
    const bucket = buckets.get(day) ?? { heartRate: [], activity: [] };
    bucket.heartRate.push(entry.metrics.heartRate);
    bucket.activity.push(entry.metrics.animalActivity);
    buckets.set(day, bucket);
  }

  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => ({
      date,
      heartRate: Math.round(values.heartRate.reduce((sum, n) => sum + n, 0) / values.heartRate.length),
      activity: Math.round(values.activity.reduce((sum, n) => sum + n, 0) / values.activity.length),
    }));
}

function filterByRange(data: ReturnType<typeof aggregateByDay>, timeRange: TimeRange) {
  if (data.length === 0) return data;

  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
  const latest = new Date(data[data.length - 1]!.date);
  const start = new Date(latest);
  start.setDate(start.getDate() - days);

  return data.filter((item) => new Date(item.date) >= start);
}

export function ChartAreaInteractive({ animals }: { animals: Animal[] }) {
  const isMobile = useIsMobile();
  const [timeRange, setTimeRange] = useState<TimeRange>('90d');
  const [animalId, setAnimalId] = useState<string | null>(null);

  // Mobilde 90g seçeneği yok; state'i effect ile değiştirmek yerine türetiyoruz.
  const effectiveTimeRange: TimeRange =
    isMobile && timeRange === '90d' ? '7d' : timeRange;

  const selectedAnimalId = useMemo(() => {
    if (animals.length === 0) return null;
    if (animalId && animals.some((animal) => animal._id === animalId)) return animalId;
    return animals[0]!._id;
  }, [animals, animalId]);

  const { data: history = [] } = useTelemetryHistory(selectedAnimalId);

  const chartData = useMemo(
    () => filterByRange(aggregateByDay(history), effectiveTimeRange),
    [history, effectiveTimeRange],
  );
  const selectedAnimal = animals.find((animal) => animal._id === selectedAnimalId);

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Telemetri Özeti</CardTitle>
        <CardDescription>
          {selectedAnimal
            ? `${selectedAnimal.earTag}${selectedAnimal.name ? ` · ${selectedAnimal.name}` : ''}`
            : 'Grafik için hayvan seçin'}
        </CardDescription>
        <CardAction className="flex flex-col items-end gap-2 @[767px]/card:flex-row">
          {animals.length > 0 && (
            <Select value={selectedAnimalId ?? ''} onValueChange={setAnimalId}>
              <SelectTrigger className="w-44" size="sm" aria-label="Hayvan seçin">
                <SelectValue placeholder="Hayvan seçin" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {animals.map((animal) => (
                  <SelectItem key={animal._id} value={animal._id} className="rounded-lg">
                    {animal.earTag}
                    {animal.name ? ` · ${animal.name}` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <ToggleGroup
            type="single"
            value={effectiveTimeRange}
            onValueChange={(value) => value && setTimeRange(value as TimeRange)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
          >
            <ToggleGroupItem value="90d">3 ay</ToggleGroupItem>
            <ToggleGroupItem value="30d">30 gün</ToggleGroupItem>
            <ToggleGroupItem value="7d">7 gün</ToggleGroupItem>
          </ToggleGroup>
          <Select
            value={effectiveTimeRange}
            onValueChange={(value) => setTimeRange(value as TimeRange)}
          >
            <SelectTrigger
              className="flex w-32 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Zaman aralığı"
            >
              <SelectValue placeholder="3 ay" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {!isMobile && (
                <SelectItem value="90d" className="rounded-lg">
                  Son 3 ay
                </SelectItem>
              )}
              <SelectItem value="30d" className="rounded-lg">
                Son 30 gün
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Son 7 gün
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {chartData.length === 0 ? (
          <div className="flex aspect-auto h-[250px] w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            {animals.length === 0
              ? 'Aktif çiftlikte hayvan yok.'
              : 'Seçili hayvan için telemetri verisi bulunamadı.'}
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="fillHeartRate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-heartRate)" stopOpacity={1} />
                  <stop offset="95%" stopColor="var(--color-heartRate)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillActivity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-activity)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-activity)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' })
                }
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) =>
                      new Date(value).toLocaleDateString('tr-TR', {
                        month: 'short',
                        day: 'numeric',
                      })
                    }
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="activity"
                type="natural"
                fill="url(#fillActivity)"
                stroke="var(--color-activity)"
                stackId="a"
              />
              <Area
                dataKey="heartRate"
                type="natural"
                fill="url(#fillHeartRate)"
                stroke="var(--color-heartRate)"
                stackId="a"
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
