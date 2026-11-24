/**
 * Alarm ac/kapat karari — saf fonksiyonlar (DB'siz test edilebilir).
 *
 * Histerezis: alarm esik asilinca acilir, ancak deger esigin "guvenli" tarafina
 * `margin` kadar geri donmeden kapanmaz. Boylece esik cevresinde salinan bir deger
 * her okumada alarm ac/kapat (ve iki webhook) uretmez.
 */
export type AlarmDirection = 'above' | 'below' | 'flag';

export type AlarmAction = 'open' | 'resolve' | 'none';

/** Metrik bazinda histerezis payi (esik ile ayni birim). */
export const ALARM_HYSTERESIS_MARGIN: Record<string, number> = {
  bodyTemperature: 0.2,
  heartRate: 3,
  batteryLevel: 2,
  coverOpen: 0,
};

export function isBreached(
  value: number,
  threshold: number,
  direction: AlarmDirection,
): boolean {
  if (direction === 'above') return value > threshold;
  if (direction === 'below') return value < threshold;
  // flag: threshold=1 ise uyari acik; value=1 ihlal demek
  return threshold === 1 && value === 1;
}

/** Aktif alarmin kapanabilmesi icin degerin histerezis bandinin disina cikmis olmasi gerekir. */
export function isCleared(
  value: number,
  threshold: number,
  direction: AlarmDirection,
  margin: number,
): boolean {
  if (direction === 'above') return value <= threshold - margin;
  if (direction === 'below') return value >= threshold + margin;
  return !(threshold === 1 && value === 1);
}

export interface AlarmDecisionInput {
  value: number;
  threshold: number;
  direction: AlarmDirection;
  margin: number;
  hasActiveAlarm: boolean;
  /** Bu okuma dahil art arda kac okumada esik ihlal edildi. */
  consecutiveBreaches: number;
  /** Alarm acmak icin gereken art arda ihlal sayisi (>= 1). */
  requiredConsecutive: number;
}

export function decideAlarmAction(input: AlarmDecisionInput): AlarmAction {
  const { value, threshold, direction, margin, hasActiveAlarm } = input;

  if (hasActiveAlarm) {
    return isCleared(value, threshold, direction, margin) ? 'resolve' : 'none';
  }
  if (
    isBreached(value, threshold, direction) &&
    input.consecutiveBreaches >= Math.max(1, input.requiredConsecutive)
  ) {
    return 'open';
  }
  return 'none';
}
