/**
 * Mock telemetri üreticisi.
 *
 * Gerçek cihaz/agent pipeline'ı (sonraki faz) yerine, firma panelinde cihaz
 * detayında gösterilecek simüle telemetri ve geçmiş üretir. Veriler eşik
 * aralıklarında rastgeledir; tek amaç UI'ı canlı/dolu göstermektir.
 */

export interface DeviceTelemetry {
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  activity: number;
  rumination: number;
  stepCount: number;
  batteryLevel: number;
  signalStrength: number;
  updatedAt: string;
}

export interface DeviceTelemetryPoint {
  date: string;
  bodyTemperature: number;
  heartRate: number;
  bloodOxygen: number;
  activity: number;
  rumination: number;
  batteryLevel: number;
  signalStrength: number;
}

function rand(min: number, max: number, decimals = 0): number {
  const v = Math.random() * (max - min) + min;
  const f = 10 ** decimals;
  return Math.round(v * f) / f;
}

/** Cihaz için anlık simüle telemetri. */
export function generateTelemetry(): DeviceTelemetry {
  return {
    bodyTemperature: rand(37.8, 39.2, 1),
    heartRate: rand(55, 85),
    bloodOxygen: rand(94, 99, 1),
    activity: rand(40, 95),
    rumination: rand(55, 90),
    stepCount: rand(0, 320),
    batteryLevel: rand(20, 100),
    signalStrength: rand(-90, -55),
    updatedAt: new Date().toISOString(),
  };
}

/** Son `hours` saat için saatlik simüle geçmiş (grafik). */
export function generateTelemetryHistory(hours = 24): DeviceTelemetryPoint[] {
  const now = Date.now();
  const points: DeviceTelemetryPoint[] = [];
  // Pil yavaşça azalan bir rampa izler ki grafik gerçekçi görünsün
  const batteryStart = rand(75, 100);
  const batteryDrainPerHour = rand(0.4, 1.2, 2);
  for (let i = hours - 1; i >= 0; i--) {
    const elapsed = hours - 1 - i;
    points.push({
      date: new Date(now - i * 3600_000).toISOString(),
      bodyTemperature: rand(37.8, 39.2, 1),
      heartRate: rand(55, 85),
      bloodOxygen: rand(94, 99, 1),
      activity: rand(40, 95),
      rumination: rand(55, 90),
      batteryLevel: Math.max(
        5,
        Math.round(batteryStart - elapsed * batteryDrainPerHour + rand(-1, 1, 1)),
      ),
      signalStrength: rand(-90, -55),
    });
  }
  return points;
}
