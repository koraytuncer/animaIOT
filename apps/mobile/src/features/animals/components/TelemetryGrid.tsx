import { Activity, Droplets, Heart, Repeat, Thermometer } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import { getTelemetryAlert } from '../utils/telemetryThresholds';
import { TelemetryMetricCard } from './TelemetryMetricCard';

interface TelemetryGridProps {
  data: AnimalTelemetry;
}

export function TelemetryGrid({ data }: TelemetryGridProps) {
  const { t } = useTranslation('animals');

  const cards = [
    {
      key: 'animalActivity' as const,
      label: t('telemetry.animalActivity'),
      value: `${data.animalActivity}`,
      icon: Activity,
    },
    {
      key: 'bodyTemperature' as const,
      label: t('telemetry.bodyTemperature'),
      value: `${data.bodyTemperature}°`,
      icon: Thermometer,
    },
    {
      key: 'heartRate' as const,
      label: t('telemetry.heartRate'),
      value: `${data.heartRate}`,
      icon: Heart,
    },
    {
      key: 'bloodOxygen' as const,
      label: t('telemetry.bloodOxygen'),
      value: `%${data.bloodOxygen}`,
      icon: Droplets,
    },
    {
      key: 'rumination' as const,
      label: t('telemetry.rumination'),
      value: `%${data.rumination}`,
      icon: Repeat,
    },
  ];

  return (
    <View className="flex-row flex-wrap gap-3">
      {cards.map((card) => (
        <TelemetryMetricCard
          key={card.key}
          label={card.label}
          value={card.value}
          icon={card.icon}
          alert={getTelemetryAlert(card.key, data[card.key])}
        />
      ))}
    </View>
  );
}
