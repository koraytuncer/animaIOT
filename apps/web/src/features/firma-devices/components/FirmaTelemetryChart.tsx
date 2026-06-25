import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from '@repo/ui';
import type { ChartConfig } from '@repo/ui';
import type { DeviceTelemetryPoint } from '../types/firmaDeviceTypes';

type MetricKey = keyof Omit<DeviceTelemetryPoint, 'date'>;
type MetricSelection = MetricKey | 'all';

const METRIC_COLORS: Record<MetricKey, string> = {
  bodyTemperature: '#ea580c',
  heartRate: '#dc2626',
  bloodOxygen: '#2563eb',
  activity: '#16a34a',
  rumination: '#9333ea',
};

const METRIC_LABEL_KEYS: Record<MetricKey, string> = {
  bodyTemperature: 'telemetry.bodyTemperature',
  heartRate: 'telemetry.heartRate',
  bloodOxygen: 'telemetry.bloodOxygen',
  activity: 'telemetry.activity',
  rumination: 'telemetry.rumination',
};

const METRIC_KEYS = Object.keys(METRIC_COLORS) as MetricKey[];

export function FirmaTelemetryChart({
  history,
  className,
}: {
  history: DeviceTelemetryPoint[];
  className?: string;
}) {
  const { t } = useTranslation('firma');
  const [metric, setMetric] = useState<MetricSelection>('all');

  const shownMetrics: MetricKey[] = metric === 'all' ? METRIC_KEYS : [metric];

  const chartConfig = Object.fromEntries(
    shownMetrics.map((key) => [
      key,
      { label: t(METRIC_LABEL_KEYS[key]), color: METRIC_COLORS[key] },
    ]),
  ) satisfies ChartConfig;

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <CardTitle className="text-base">{t('telemetry.chartTitle')}</CardTitle>
        <Select value={metric} onValueChange={(v) => setMetric(v as MetricSelection)}>
          <SelectTrigger size="sm" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('telemetry.all', { defaultValue: 'Tümü' })}</SelectItem>
            {METRIC_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                {t(METRIC_LABEL_KEYS[key])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 px-2 sm:px-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-full min-h-[300px] w-full">
          <AreaChart data={history}>
            <defs>
              {shownMetrics.map((key) => (
                <linearGradient key={key} id={`firma-fill-${key}`} x1="0" y1="0" x2="0" y2="1">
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
                new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            />
            <YAxis tickLine={false} axisLine={false} width={36} />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(v) => new Date(v).toLocaleString()}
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
                fill={`url(#firma-fill-${key})`}
                fillOpacity={metric === 'all' ? 0.1 : 1}
                stroke={METRIC_COLORS[key]}
                strokeWidth={1.5}
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
