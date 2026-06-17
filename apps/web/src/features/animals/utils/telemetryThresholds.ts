import i18n from '@/core/i18n';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import type { TelemetryAlert } from '../components/TelemetryCard';

type MetricKey = keyof Omit<AnimalTelemetry, 'updatedAt'>;

interface Threshold {
  min?: number;
  max?: number;
  alertKey: string;
  linkKey?: string;
}

const THRESHOLDS: Partial<Record<MetricKey, Threshold>> = {
  bodyTemperature: {
    max: 39.5,
    alertKey: 'animals:alerts.temperature',
    linkKey: 'animals:alerts.temperatureLink',
  },
  heartRate: {
    min: 48,
    max: 84,
    alertKey: 'animals:alerts.heartRate',
  },
  bloodOxygen: {
    min: 90,
    alertKey: 'animals:alerts.bloodOxygen',
  },
};

export function getTelemetryAlert(
  key: MetricKey,
  value: number,
): TelemetryAlert | undefined {
  const threshold = THRESHOLDS[key];
  if (!threshold) return undefined;

  const tooHigh = threshold.max !== undefined && value > threshold.max;
  const tooLow = threshold.min !== undefined && value < threshold.min;

  if (!tooHigh && !tooLow) return undefined;

  const alert: TelemetryAlert = {
    message: i18n.t(threshold.alertKey),
  };

  if (threshold.linkKey) {
    alert.link = { label: i18n.t(threshold.linkKey), href: '#' };
  }

  return alert;
}
