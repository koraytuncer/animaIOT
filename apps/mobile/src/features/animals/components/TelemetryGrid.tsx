import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Section } from '@/ui';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import { timeAgo } from '../utils/format';
import { getTelemetryAlert, type TelemetryAlert } from '../utils/telemetryThresholds';

interface TelemetryGridProps {
  /** Sunucudan gelen son ölçüm — istemcide değiştirilmez/oynatılmaz. */
  data: AnimalTelemetry;
  /** Canlı akış bağlıyken başlık notunda "Canlı" yazar. */
  live?: boolean;
}

interface Metric {
  key: 'animalActivity' | 'bodyTemperature' | 'heartRate' | 'bloodOxygen' | 'rumination';
  label: string;
  value: string;
  alert?: TelemetryAlert;
}

/**
 * Son telemetri ölçümleri — her ölçüm bir satır: solda ad, sağda büyük değer. Değerler ve eşik
 * uyarıları yalnızca sunucunun döndürdüğü gerçek veriye dayanır; ölçüm zamanı başlığın yanındadır.
 * Eşik aşımında değer kırmızıya döner ve açıklaması aynı satırda, adın altında yazar.
 */
export function TelemetryGrid({ data, live = false }: TelemetryGridProps) {
  const { t } = useTranslation('animals');
  const updatedAt = t('telemetry.updatedAt', { time: timeAgo(data.updatedAt) });

  const base: Omit<Metric, 'alert'>[] = [
    { key: 'bodyTemperature', label: t('telemetry.bodyTemperature'), value: `${data.bodyTemperature}°` },
    { key: 'heartRate', label: t('telemetry.heartRate'), value: `${data.heartRate}` },
    { key: 'bloodOxygen', label: t('telemetry.bloodOxygen'), value: `%${data.bloodOxygen}` },
    { key: 'animalActivity', label: t('telemetry.animalActivity'), value: `${data.animalActivity}` },
    { key: 'rumination', label: t('telemetry.rumination'), value: `%${data.rumination}` },
  ];
  const metrics: Metric[] = base.map((metric) => ({ ...metric, alert: getTelemetryAlert(metric.key, data[metric.key]) }));

  return (
    <Section title={t('telemetry.title')} note={live ? `${t('telemetry.live')} · ${updatedAt}` : updatedAt}>
      {metrics.map(({ key, label, value, alert }) => (
        <View
          key={key}
          accessible
          accessibilityRole={alert ? 'alert' : undefined}
          accessibilityLabel={[label, value, alert?.message].filter(Boolean).join(', ')}
          className="min-h-14 flex-row items-center gap-3 px-4 py-3"
        >
          <View className="flex-1 gap-0.5">
            <Text className="text-base text-foreground">{label}</Text>
            {alert ? <Text className="text-sm text-destructive-foreground">{alert.message}</Text> : null}
          </View>
          <Text
            className={alert ? 'text-xl font-semibold text-destructive' : 'text-xl font-semibold text-foreground'}
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {value}
          </Text>
        </View>
      ))}
    </Section>
  );
}
