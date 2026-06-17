import { useEffect, useState } from 'react';
import type { AnimalTelemetry } from '../types/animalDetailTypes';

interface LiveConfig {
  min: number;
  max: number;
  step: number;
  decimals: number;
}

/** Hangi metrik ne kadar oynak — gerçekçi fizyolojik sınırlar. */
const LIVE_CONFIG: Record<string, LiveConfig> = {
  heartRate: { min: 60, max: 80, step: 2, decimals: 0 },
  bodyTemperature: { min: 39.6, max: 40.4, step: 0.1, decimals: 1 },
  animalActivity: { min: 45, max: 95, step: 4, decimals: 0 },
};

function drift(value: number, cfg: LiveConfig): number {
  const delta = (Math.random() - 0.5) * 2 * cfg.step;
  const next = Math.min(cfg.max, Math.max(cfg.min, value + delta));
  return +next.toFixed(cfg.decimals);
}

/**
 * Telemetri verisini periyodik olarak küçük adımlarla oynatır.
 * Yalnızca oynak metrikler (nabız, sıcaklık, aktivite) değişir;
 * kan oksijen ve aşım aktivitesi sabit kalır. Gerçek cihaz
 * entegrasyonunda bu hook canlı veri akışıyla değiştirilecek.
 */
export function useLiveTelemetry(
  initial: AnimalTelemetry,
  intervalMs = 2000,
): AnimalTelemetry {
  const [prevInitial, setPrevInitial] = useState(initial);
  const [live, setLive] = useState(initial);

  if (prevInitial !== initial) {
    setPrevInitial(initial);
    setLive(initial);
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setLive((prev) => ({
        ...prev,
        heartRate: drift(prev.heartRate, LIVE_CONFIG.heartRate),
        bodyTemperature: drift(prev.bodyTemperature, LIVE_CONFIG.bodyTemperature),
        animalActivity: drift(prev.animalActivity, LIVE_CONFIG.animalActivity),
        updatedAt: new Date().toISOString(),
      }));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return live;
}
