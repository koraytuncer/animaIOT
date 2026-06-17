import { Activity, Heart, Thermometer, Droplets, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import { getTelemetryAlert } from '../utils/telemetryThresholds';
import { TelemetryCard } from './TelemetryCard';

export function TelemetryGrid({ data }: { data: AnimalTelemetry }) {
  const { t } = useTranslation('animals');

  const cards = [
    { key: 'animalActivity' as const, label: t('telemetry.animalActivity'), value: `${data.animalActivity}`, icon: Activity },
    { key: 'bodyTemperature' as const, label: t('telemetry.bodyTemperature'), value: `${data.bodyTemperature}°`, icon: Thermometer },
    { key: 'heartRate' as const, label: t('telemetry.heartRate'), value: `${data.heartRate}`, icon: Heart },
    { key: 'bloodOxygen' as const, label: t('telemetry.bloodOxygen'), value: `%${data.bloodOxygen}`, icon: Droplets },
    { key: 'breedingActivity' as const, label: t('telemetry.breedingActivity'), value: `%${data.breedingActivity}`, icon: Zap },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
      {cards.map((card) => (
        <TelemetryCard
          key={card.label}
          label={card.label}
          value={card.value}
          icon={card.icon}
          alert={getTelemetryAlert(card.key, data[card.key])}
        />
      ))}
    </div>
  );
}
