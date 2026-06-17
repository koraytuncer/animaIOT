import type { AnimalTelemetry } from '../types/animalDetailTypes';
import type { TelemetryAlert } from '../components/TelemetryCard';

type MetricKey = keyof Omit<AnimalTelemetry, 'updatedAt'>;

interface Threshold {
  min?: number;
  max?: number;
  /** Eşik aşıldığında gösterilecek uyarı (değer yerine `{value}` konur). */
  alert: TelemetryAlert;
}

/**
 * Her metrik için normal aralık. Değer min/max dışına çıkarsa
 * kart uyarı moduna geçer. Eşikler gerçek veteriner referanslarına
 * göre ayarlanabilir.
 */
const THRESHOLDS: Partial<Record<MetricKey, Threshold>> = {
  bodyTemperature: {
    max: 39.5,
    alert: {
      message:
        'Vücut sıcaklığı normal aralığın üzerinde (>39.5°C). Hayvanda ateş ya da enfeksiyon olabilir, kontrol etmeniz önerilir.',
      link: { label: 'Sığırlarda ateş hakkında bilgi', href: '#' },
    },
  },
  heartRate: {
    min: 48,
    max: 84,
    alert: {
      message:
        'Nabız normal aralığın dışında (48–84 bpm). Stres, ağrı veya dolaşım sorunu işareti olabilir.',
    },
  },
  bloodOxygen: {
    min: 90,
    alert: {
      message:
        'Kan oksijen seviyesi düşük (<%90). Solunum problemi açısından değerlendirilmelidir.',
    },
  },
};

/** Metrik değeri eşik dışındaysa ilgili uyarıyı döner, değilse undefined. */
export function getTelemetryAlert(
  key: MetricKey,
  value: number,
): TelemetryAlert | undefined {
  const threshold = THRESHOLDS[key];
  if (!threshold) return undefined;

  const tooHigh = threshold.max !== undefined && value > threshold.max;
  const tooLow = threshold.min !== undefined && value < threshold.min;

  return tooHigh || tooLow ? threshold.alert : undefined;
}
