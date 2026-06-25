import {
  Activity,
  Heart,
  Thermometer,
  Droplets,
  Repeat,
  Footprints,
  BatteryFull,
  Signal,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@repo/ui';
import type { DeviceTelemetry } from '../types/firmaDeviceTypes';

interface MetricCard {
  label: string;
  value: string;
  icon: LucideIcon;
}

export function FirmaTelemetryGrid({ data }: { data: DeviceTelemetry }) {
  const { t } = useTranslation('firma');

  const cards: MetricCard[] = [
    { label: t('telemetry.bodyTemperature'), value: `${data.bodyTemperature}°`, icon: Thermometer },
    { label: t('telemetry.heartRate'), value: `${data.heartRate}`, icon: Heart },
    { label: t('telemetry.bloodOxygen'), value: `%${data.bloodOxygen}`, icon: Droplets },
    { label: t('telemetry.activity'), value: `${data.activity}`, icon: Activity },
    { label: t('telemetry.rumination'), value: `%${data.rumination}`, icon: Repeat },
    { label: t('telemetry.stepCount'), value: `${data.stepCount}`, icon: Footprints },
    { label: t('telemetry.battery'), value: `%${data.batteryLevel}`, icon: BatteryFull },
    { label: t('telemetry.signal'), value: `${data.signalStrength} dBm`, icon: Signal },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="bg-gradient-to-t from-primary/3 to-card py-0 dark:bg-card"
        >
          <CardContent className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-5">
            <div className="flex justify-end">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 sm:h-10 sm:w-10">
                <card.icon className="h-4 w-4 text-green-600 sm:h-5 sm:w-5" />
              </div>
            </div>
            <div className="text-left">
              <p className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{card.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
