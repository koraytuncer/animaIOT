import { Activity, Heart, Thermometer, Droplets, Zap } from 'lucide-react';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import { getTelemetryAlert } from '../utils/telemetryThresholds';
import { TelemetryCard } from './TelemetryCard';

export function TelemetryGrid({ data }: { data: AnimalTelemetry }) {
  const cards = [
    {
      key: 'animalActivity' as const,
      label: 'Hayvan Aktivitesi',
      value: `${data.animalActivity}`,
      icon: Activity,
    },
    {
      key: 'bodyTemperature' as const,
      label: 'Vücut Sıcaklığı',
      value: `${data.bodyTemperature}°`,
      icon: Thermometer,
    },
    {
      key: 'heartRate' as const,
      label: 'Nabız',
      value: `${data.heartRate}`,
      icon: Heart,
    },
    {
      key: 'bloodOxygen' as const,
      label: 'Kan Oksijen',
      value: `%${data.bloodOxygen}`,
      icon: Droplets,
    },
    {
      key: 'breedingActivity' as const,
      label: 'Aşım Aktivitesi',
      value: `%${data.breedingActivity}`,
      icon: Zap,
    },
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
