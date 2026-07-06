import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Card, CardContent, Skeleton, Text } from '@/components/ui';
import { softShadow } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { useAnimalHistory } from '../hooks/useAnimals';
import type { AnimalHistoryPoint } from '../types/animalDetailTypes';

type MetricKey = keyof Omit<AnimalHistoryPoint, 'date'>;
type MetricSelection = MetricKey | 'all';

const METRIC_COLORS: Record<MetricKey, string> = {
  animalActivity: '#16a34a',
  bodyTemperature: '#ea580c',
  heartRate: '#dc2626',
  bloodOxygen: '#2563eb',
  rumination: '#9333ea',
};

const METRIC_KEYS = Object.keys(METRIC_COLORS) as MetricKey[];

const PRESETS = [
  { value: '7', key: 'telemetry.7d' },
  { value: '30', key: 'telemetry.30d' },
  { value: '90', key: 'telemetry.90d' },
  { value: '365', key: 'telemetry.365d' },
] as const;

function toApiDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function presetRange(days: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  return { from: toApiDate(from), to: toApiDate(to) };
}

function buildPath(
  points: AnimalHistoryPoint[],
  key: MetricKey,
  width: number,
  height: number,
  padding: number,
): string {
  if (points.length === 0) return '';

  const values = points.map((p) => p[key]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  return points
    .map((point, i) => {
      const x = padding + (i / Math.max(points.length - 1, 1)) * innerW;
      const y = padding + innerH - ((point[key] - min) / range) * innerH;
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
}

function buildAreaPath(
  points: AnimalHistoryPoint[],
  key: MetricKey,
  width: number,
  height: number,
  padding: number,
): string {
  const line = buildPath(points, key, width, height, padding);
  if (!line) return '';
  const innerW = width - padding * 2;
  const bottom = height - padding;
  const lastX = padding + innerW;
  return `${line} L${lastX},${bottom} L${padding},${bottom} Z`;
}

interface TelemetryHistoryChartProps {
  animalId: string;
}

export function TelemetryHistoryChart({ animalId }: TelemetryHistoryChartProps) {
  const { t } = useTranslation('animals');
  const [metric, setMetric] = useState<MetricSelection>('all');
  const [preset, setPreset] = useState('30');

  const { from, to } = useMemo(() => presetRange(Number(preset)), [preset]);
  const { data: history = [], isLoading } = useAnimalHistory(animalId, from, to);

  const shownMetrics: MetricKey[] = metric === 'all' ? METRIC_KEYS : [metric];

  const chartW = 320;
  const chartH = 160;
  const padding = 8;

  return (
    <Card style={softShadow}>
      <CardContent className="gap-4 p-4">
        <Text className="text-base font-semibold text-foreground">{t('telemetry.chartTitle')}</Text>

        <View className="flex-row flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Pressable
              key={p.value}
              onPress={() => setPreset(p.value)}
              className={cn(
                'rounded-full border px-3 py-1.5',
                preset === p.value ? 'border-primary bg-primary' : 'border-border bg-background',
              )}
            >
              <Text
                className={cn(
                  'text-xs font-medium',
                  preset === p.value ? 'text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                {t(p.key)}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row flex-wrap gap-2">
          <Pressable
            onPress={() => setMetric('all')}
            className={cn(
              'rounded-full border px-3 py-1.5',
              metric === 'all' ? 'border-ring bg-accent' : 'border-border',
            )}
          >
            <Text className="text-xs font-medium text-foreground">{t('telemetry.all')}</Text>
          </Pressable>
          {METRIC_KEYS.map((key) => (
            <Pressable
              key={key}
              onPress={() => setMetric(key)}
              className={cn(
                'rounded-full border px-3 py-1.5',
                metric === key ? 'border-ring bg-accent' : 'border-border',
              )}
            >
              <Text className="text-xs font-medium text-foreground" numberOfLines={1}>
                {t(`telemetry.${key}`)}
              </Text>
            </Pressable>
          ))}
        </View>

        {isLoading ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : history.length === 0 ? (
          <View className="h-40 items-center justify-center rounded-xl bg-muted/30">
            <Text className="text-sm text-muted-foreground">{t('noHistory')}</Text>
          </View>
        ) : (
          <View className="items-center">
            <Svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
              <Defs>
                {shownMetrics.map((key) => (
                  <LinearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor={METRIC_COLORS[key]} stopOpacity={0.35} />
                    <Stop offset="100%" stopColor={METRIC_COLORS[key]} stopOpacity={0.02} />
                  </LinearGradient>
                ))}
              </Defs>
              {shownMetrics.map((key) => (
                <Path
                  key={`area-${key}`}
                  d={buildAreaPath(history, key, chartW, chartH, padding)}
                  fill={`url(#grad-${key})`}
                />
              ))}
              {shownMetrics.map((key) => (
                <Path
                  key={`line-${key}`}
                  d={buildPath(history, key, chartW, chartH, padding)}
                  stroke={METRIC_COLORS[key]}
                  strokeWidth={metric === 'all' ? 1.5 : 2}
                  fill="none"
                />
              ))}
            </Svg>
          </View>
        )}
      </CardContent>
    </Card>
  );
}
