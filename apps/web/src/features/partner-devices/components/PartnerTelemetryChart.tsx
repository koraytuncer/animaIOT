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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from '@repo/ui';
import type { ChartConfig } from '@repo/ui';
import type { DeviceTelemetryPoint } from '../types/partnerDeviceTypes';

/** Partner cihaz grafiği yalnızca cihaz metriklerini gösterir (pil, sinyal). */
type MetricKey = 'batteryLevel' | 'signalStrength';

const METRIC_COLORS: Record<MetricKey, string> = {
  batteryLevel: 'var(--success)',
  signalStrength: 'var(--info)',
};

const METRIC_LABEL_KEYS: Record<MetricKey, string> = {
  batteryLevel: 'telemetry.battery',
  signalStrength: 'telemetry.signal',
};

const METRIC_KEYS = Object.keys(METRIC_COLORS) as MetricKey[];

export function PartnerTelemetryChart({
  history,
  className,
}: {
  history: DeviceTelemetryPoint[];
  className?: string;
}) {
  const { t } = useTranslation('partner');
  const [metric, setMetric] = useState<MetricKey>('batteryLevel');

  const chartConfig = {
    [metric]: { label: t(METRIC_LABEL_KEYS[metric]), color: METRIC_COLORS[metric] },
  } satisfies ChartConfig;

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <CardTitle className="text-base">{t('telemetry.chartTitle')}</CardTitle>
        <Select value={metric} onValueChange={(v) => setMetric(v as MetricKey)}>
          <SelectTrigger size="sm" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {METRIC_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                {t(METRIC_LABEL_KEYS[key])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 px-2 sm:px-6">
        {history.length === 0 ? (
          <div className="flex h-full min-h-[300px] items-center justify-center text-sm text-muted-foreground">
            {t('telemetry.noData')}
          </div>
        ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-full min-h-[300px] w-full">
          <AreaChart data={history}>
            <defs>
              <linearGradient id={`partner-fill-${metric}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={METRIC_COLORS[metric]} stopOpacity={0.4} />
                <stop offset="95%" stopColor={METRIC_COLORS[metric]} stopOpacity={0.05} />
              </linearGradient>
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
            <Area
              dataKey={metric}
              type="monotone"
              fill={`url(#partner-fill-${metric})`}
              stroke={METRIC_COLORS[metric]}
              strokeWidth={1.5}
            />
          </AreaChart>
        </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
