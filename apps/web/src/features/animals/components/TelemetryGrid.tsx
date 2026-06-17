import { Activity, Heart, Thermometer, Droplets, Zap } from 'lucide-react';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import { TelemetryCard } from './TelemetryCard';

export function TelemetryGrid({ data }: { data: AnimalTelemetry }) {
  const cards = [
    { label: 'Hayvan Aktivitesi', value: `${data.animalActivity}`, icon: Activity },
    { label: 'Vücut Sıcaklığı', value: `${data.bodyTemperature}°`, icon: Thermometer },
    { label: 'Nabız', value: `${data.heartRate}`, icon: Heart },
    { label: 'Kan Oksijen', value: `%${data.bloodOxygen}`, icon: Droplets },
    { label: 'Aşım Aktivitesi', value: `%${data.breedingActivity}`, icon: Zap },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
      {cards.map((card) => (
        <TelemetryCard
          key={card.label}
          label={card.label}
          value={card.value}
          icon={card.icon}
        />
      ))}
    </div>
  );
}
