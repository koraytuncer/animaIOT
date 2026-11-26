import { Chip, EmptyState, Frame, LineChart, Skeleton, Tabs, type LineChartDatum } from 'panelui-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorView } from '@/components/StateViews';
import i18n from '@/i18n';
import { useAnimalHistory } from '../hooks/useAnimals';
import type { AnimalHistoryPoint } from '../types/animalDetailTypes';
import { toLocalISODate } from '../utils/format';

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

function presetRange(days: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  return { from: toLocalISODate(from), to: toLocalISODate(to) };
}

/** Eksen/okuma etiketi — kısa yerel tarih ('YYYY-MM-DD' yerel gün olarak yorumlanır). */
function shortDate(iso: unknown): string {
  if (typeof iso !== 'string') return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' });
}

interface TelemetryHistoryChartProps {
  animalId: string;
}

/**
 * Telemetri geçmişi — PanelUI `Frame` içinde aralık `Tabs`'ı, metrik `Chip`'leri ve `LineChart`.
 * Metrikler farklı birimlerde (°C, bpm, %) olduğu için tek eksende aynı anda çizilmez; bir metrik seçilir.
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
    <Frame>
      <Frame.Header>
        <Frame.Title>{t('telemetry.chartTitle')}</Frame.Title>
      </Frame.Header>
      <Frame.Panel>
        <Frame.Row>
          <Tabs value={preset} defaultValue="30" onValueChange={setPreset} size="sm" className="flex-1">
            <Tabs.List accessibilityLabel={t('telemetry.dateRange')}>
              {PRESETS.map((p) => (
                <Tabs.Trigger key={p.value} value={p.value}>
                  {t(p.key)}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Tabs>
        </Frame.Row>

        <Frame.Row wrap>
          {METRIC_KEYS.map((key) => (
            <Chip key={key} size="sm" selected={metric === key} onPress={() => setMetric(key)}>
              {t(`telemetry.${key}`)}
            </Chip>
          ))}
        </Frame.Row>

        <Frame.Row>
          <Frame.Content>
            {isPending ? (
              <Skeleton className="h-44 w-full rounded-lg" label={t('common:status.loading')} />
            ) : isError && !history ? (
              <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
            ) : !history || history.length === 0 ? (
              <EmptyState size="sm">
                <EmptyState.Header>
                  <EmptyState.Description>{t('noHistory')}</EmptyState.Description>
                </EmptyState.Header>
              </EmptyState>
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
          </Frame.Content>
        </Frame.Row>
      </Frame.Panel>
    </Frame>
  );
}
