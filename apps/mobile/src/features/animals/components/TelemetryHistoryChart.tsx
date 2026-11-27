import { Chip, LineChart, Skeleton, Tabs, type LineChartDatum } from 'panelui-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { ErrorView } from '@/components/StateViews';
import i18n from '@/i18n';
import { useAnimalHistory } from '../hooks/useAnimals';
import type { AnimalHistoryPoint } from '../types/animalDetailTypes';

type MetricKey = keyof Omit<AnimalHistoryPoint, 'date'>;

/** Seri → tema grafik token sırası (`--color-chart-N`); ham renk yok. */
const METRIC_COLOR_INDEX: Record<MetricKey, 1 | 2 | 3 | 4 | 5> = {
  animalActivity: 1,
  bodyTemperature: 2,
  heartRate: 3,
  bloodOxygen: 4,
  rumination: 5,
};

const METRIC_KEYS = Object.keys(METRIC_COLOR_INDEX) as MetricKey[];

const PRESETS = [
  { value: '7', key: 'telemetry.7d' },
  { value: '30', key: 'telemetry.30d' },
  { value: '90', key: 'telemetry.90d' },
  { value: '365', key: 'telemetry.365d' },
] as const;

/**
 * Son N gün — yerel gün sınırlarıyla tam ISO zaman damgası gönderilir. Salt tarih ('YYYY-MM-DD')
 * sunucuda UTC gece yarısı sayılır: `to` bugünün başına denk gelir ve bugünün verisi dışarıda kalır.
 */
function presetRange(days: number): { from: string; to: string } {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  return { from: from.toISOString(), to: to.toISOString() };
}

/** Eksen/okuma etiketi — kısa yerel tarih (salt 'YYYY-MM-DD' yerel gün olarak yorumlanır). */
function shortDate(iso: unknown): string {
  if (typeof iso !== 'string') return '';
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' });
}

interface TelemetryHistoryChartProps {
  animalId: string;
}

/**
 * Telemetri geçmişi — tek yüzeyde aralık sekmeleri, metrik seçimi ve çizgi grafik.
 * Metrikler farklı birimlerde (°C, bpm, %) olduğu için aynı eksende çizilmez; bir metrik seçilir.
 */
export function TelemetryHistoryChart({ animalId }: TelemetryHistoryChartProps) {
  const { t } = useTranslation('animals');
  const [metric, setMetric] = useState<MetricKey>('bodyTemperature');
  const [preset, setPreset] = useState('30');

  const { from, to } = useMemo(() => presetRange(Number(preset)), [preset]);
  const { data: history, isPending, isError, refetch, isRefetching } = useAnimalHistory(animalId, from, to);

  const metricLabel = t(`telemetry.${metric}`);
  // Grafik satırları: x etiketi (tarih) + seçili metriğin değeri.
  const chartData = useMemo<LineChartDatum[]>(
    () => (history ?? []).map((point) => ({ date: point.date, [metric]: point[metric] })),
    [history, metric],
  );

  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="px-4 text-sm font-semibold text-muted-foreground">
        {t('telemetry.chartTitle')}
      </Text>
      <View className="gap-4 rounded-2xl bg-card p-4">
        <Tabs value={preset} defaultValue="30" onValueChange={setPreset} size="sm">
          <Tabs.List accessibilityLabel={t('telemetry.dateRange')}>
            {PRESETS.map((p) => (
              <Tabs.Trigger key={p.value} value={p.value}>
                {t(p.key)}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs>

        <View className="flex-row flex-wrap gap-2">
          {METRIC_KEYS.map((key) => (
            <Chip key={key} size="sm" selected={metric === key} onPress={() => setMetric(key)}>
              {t(`telemetry.${key}`)}
            </Chip>
          ))}
        </View>

        {isPending ? (
          <Skeleton className="h-44 w-full rounded-lg" label={t('common:status.loading')} />
        ) : isError && !history ? (
          <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
        ) : !history || history.length === 0 ? (
          <Text className="py-10 text-center text-sm text-muted-foreground">{t('noHistory')}</Text>
        ) : (
          <LineChart
            data={chartData}
            xDataKey="date"
            aspectRatio={1.6}
            accessibilityLabel={`${t('telemetry.chartTitle')}: ${metricLabel}`}
          >
            <LineChart.Grid />
            <LineChart.Area dataKey={metric} colorIndex={METRIC_COLOR_INDEX[metric]} />
            <LineChart.Line dataKey={metric} colorIndex={METRIC_COLOR_INDEX[metric]} />
            <LineChart.XAxis ticks={4} format={(datum) => shortDate(datum.date)} />
            <LineChart.YAxis />
            <LineChart.Tooltip formatX={(datum) => shortDate(datum.date)} />
          </LineChart>
        )}
      </View>
    </View>
  );
}
