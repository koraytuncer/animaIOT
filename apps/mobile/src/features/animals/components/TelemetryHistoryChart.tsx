import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Skeleton, Text } from '@/components/ui';
import { ErrorState } from '@/components/widgets';
import { useThemeColors, type ThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';
import { useAnimalHistory } from '../hooks/useAnimals';
import type { AnimalHistoryPoint } from '../types/animalDetailTypes';
import { toLocalISODate } from '../utils/format';

type MetricKey = keyof Omit<AnimalHistoryPoint, 'date'>;
type MetricSelection = MetricKey | 'all';

/** Seri → tema grafik token'ı (ham renk yok; bkz. lib/colors.ts). */
const METRIC_COLOR_TOKEN: Record<MetricKey, keyof Pick<ThemeColors, 'chart1' | 'chart2' | 'chart3' | 'chart4' | 'chart5'>> = {
  animalActivity: 'chart1',
  bodyTemperature: 'chart2',
  heartRate: 'chart3',
  bloodOxygen: 'chart4',
  rumination: 'chart5',
};

const METRIC_KEYS = Object.keys(METRIC_COLOR_TOKEN) as MetricKey[];

const PRESETS = [
  { value: '7', key: 'telemetry.7d' },
  { value: '30', key: 'telemetry.30d' },
  { value: '90', key: 'telemetry.90d' },
  { value: '365', key: 'telemetry.365d' },
] as const;

const CHART_W = 320;
const CHART_H = 160;
const CHART_PADDING = 8;

function presetRange(days: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  return { from: toLocalISODate(from), to: toLocalISODate(to) };
}

/** Çizgi ve alan path'lerini tek geçişte üretir (min/max için spread yok — uzun seride güvenli). */
function buildPaths(points: AnimalHistoryPoint[], key: MetricKey): { line: string; area: string } {
  if (points.length === 0) return { line: '', area: '' };

  let min = Infinity;
  let max = -Infinity;
  for (const point of points) {
    const value = point[key];
    if (value < min) min = value;
    if (value > max) max = value;
  }
  const range = max - min || 1;

  const innerW = CHART_W - CHART_PADDING * 2;
  const innerH = CHART_H - CHART_PADDING * 2;
  const lastIndex = Math.max(points.length - 1, 1);

  const line = points
    .map((point, i) => {
      const x = CHART_PADDING + (i / lastIndex) * innerW;
      const y = CHART_PADDING + innerH - ((point[key] - min) / range) * innerH;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const bottom = CHART_H - CHART_PADDING;
  const area = `${line} L${CHART_PADDING + innerW},${bottom} L${CHART_PADDING},${bottom} Z`;
  return { line, area };
}

/** Seçilebilir filtre çipi — rozetlerle aynı `rounded-md` ölçeği. */
function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      className={cn('rounded-md px-3 py-1.5 active:opacity-70', selected ? 'bg-primary' : 'bg-background')}
    >
      <Text
        numberOfLines={1}
        className={cn('text-xs font-medium', selected ? 'text-primary-foreground' : 'text-muted-foreground')}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface TelemetryHistoryChartProps {
  animalId: string;
}

export function TelemetryHistoryChart({ animalId }: TelemetryHistoryChartProps) {
  const { t } = useTranslation('animals');
  const colors = useThemeColors();
  const [metric, setMetric] = useState<MetricSelection>('all');
  const [preset, setPreset] = useState('30');

  const { from, to } = useMemo(() => presetRange(Number(preset)), [preset]);
  const { data: history, isPending, isError, refetch, isRefetching } = useAnimalHistory(animalId, from, to);

  const shownMetrics = useMemo<MetricKey[]>(() => (metric === 'all' ? METRIC_KEYS : [metric]), [metric]);

  // Path üretimi yalnızca veri/seçim değişince çalışır (her render'da değil).
  const series = useMemo(
    () => shownMetrics.map((key) => ({ key, ...buildPaths(history ?? [], key) })),
    [history, shownMetrics],
  );

  return (
    <View className="gap-2">
      <Text className="px-4 text-xs font-medium uppercase text-muted-foreground">{t('telemetry.chartTitle')}</Text>

      <View className="gap-4 rounded-lg bg-secondary p-4">
        <View className="flex-row flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Chip key={p.value} label={t(p.key)} selected={preset === p.value} onPress={() => setPreset(p.value)} />
          ))}
        </View>

        <View className="flex-row flex-wrap gap-2">
          <Chip label={t('telemetry.all')} selected={metric === 'all'} onPress={() => setMetric('all')} />
          {METRIC_KEYS.map((key) => (
            <Chip
              key={key}
              label={t(`telemetry.${key}`)}
              selected={metric === key}
              onPress={() => setMetric(key)}
            />
          ))}
        </View>

        {isPending ? (
          <Skeleton className="h-40 w-full rounded-lg bg-border" />
        ) : isError && !history ? (
          <ErrorState className="py-6" onRetry={() => void refetch()} retrying={isRefetching} />
        ) : !history || history.length === 0 ? (
          <View className="h-40 items-center justify-center">
            <Text className="text-sm text-muted-foreground">{t('noHistory')}</Text>
          </View>
        ) : (
          <>
            <View accessible accessibilityRole="image" accessibilityLabel={t('telemetry.chartTitle')}>
              <Svg width="100%" height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`}>
                <Defs>
                  {series.map(({ key }) => (
                    <LinearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0%" stopColor={colors[METRIC_COLOR_TOKEN[key]]} stopOpacity={0.3} />
                      <Stop offset="100%" stopColor={colors[METRIC_COLOR_TOKEN[key]]} stopOpacity={0.02} />
                    </LinearGradient>
                  ))}
                </Defs>
                {/* Alan dolgusu yalnız tek seri seçiliyken — çok seride çizgiler birbirini örtmesin. */}
                {metric !== 'all'
                  ? series.map(({ key, area }) => <Path key={`area-${key}`} d={area} fill={`url(#grad-${key})`} />)
                  : null}
                {series.map(({ key, line }) => (
                  <Path
                    key={`line-${key}`}
                    d={line}
                    stroke={colors[METRIC_COLOR_TOKEN[key]]}
                    strokeWidth={metric === 'all' ? 1.5 : 2}
                    fill="none"
                  />
                ))}
              </Svg>
            </View>

            {/* Lejant — renk tek başına anlam taşımasın diye her serinin adı yanında yazılır. */}
            <View className="flex-row flex-wrap gap-x-4 gap-y-1.5">
              {shownMetrics.map((key) => (
                <View key={key} className="flex-row items-center gap-1.5">
                  <View
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: colors[METRIC_COLOR_TOKEN[key]] }}
                  />
                  <Text className="text-xs text-muted-foreground">{t(`telemetry.${key}`)}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}
