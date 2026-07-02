export interface DeviceTelemetryState {
  batteryLevel: number;
  ticks: number;
  scenario: string;
  lastBodyTemp: number;
  lastHeartRate: number;
}

export function createInitialState(scenario: string): DeviceTelemetryState {
  return {
    batteryLevel: 100.0,
    ticks: 0,
    scenario,
    lastBodyTemp: 38.5,
    lastHeartRate: 70,
  };
}

export function generateTelemetryData(state: DeviceTelemetryState) {
  state.ticks++;

  // 1. Pil tüketimi
  let batteryDecrease = 0.05; // normal pil tüketimi
  if (state.scenario === 'low-battery') {
    batteryDecrease = 15.0; // hızlı pil düşüşü
  }
  state.batteryLevel = Math.max(0, state.batteryLevel - batteryDecrease);

  // 2. Senaryoya özel metrikler
  let bodyTemp = state.lastBodyTemp;
  let heartRate = state.lastHeartRate;
  let coverOpen = false;

  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  if (state.scenario === 'fever') {
    // Ateş senaryosu: Vücut sıcaklığı 5 tick içinde 40.5'e yükselsin
    const targetTemp = 40.6;
    const diff = targetTemp - state.lastBodyTemp;
    if (state.ticks <= 5) {
      bodyTemp = state.lastBodyTemp + diff / (6 - state.ticks);
    } else {
      bodyTemp = targetTemp + rand(-0.1, 0.1);
    }
    // Ateşli hayvanda nabız da yükselir
    heartRate = Math.round(115 + rand(-5, 5));
  } else if (state.scenario === 'cover-open') {
    coverOpen = true;
    bodyTemp = 38.5 + rand(-0.2, 0.2);
    heartRate = Math.round(72 + rand(-5, 5));
  } else if (state.scenario === 'low-battery') {
    bodyTemp = 38.5 + rand(-0.2, 0.2);
    heartRate = Math.round(72 + rand(-5, 5));
  } else {
    // Normal / varsayılan durum
    // Normal sıcaklık: 37.0 - 39.7
    bodyTemp = state.lastBodyTemp + rand(-0.1, 0.1);
    if (bodyTemp < 37.3) bodyTemp = 37.3 + rand(0, 0.2);
    if (bodyTemp > 39.4) bodyTemp = 39.4 - rand(0, 0.2);

    // Normal nabız: 48 - 100
    heartRate = Math.round(state.lastHeartRate + rand(-3, 3));
    if (heartRate < 54) heartRate = 54 + Math.round(rand(0, 4));
    if (heartRate > 94) heartRate = 94 - Math.round(rand(0, 4));
  }

  state.lastBodyTemp = bodyTemp;
  state.lastHeartRate = heartRate;

  // Diğer ortak metrikler
  const bloodOxygen = Math.round(95 + rand(0, 4)); // 95% - 99%
  const animalActivity = Math.round(40 + rand(-10, 30));
  const ruminationActivity = Math.round(50 + rand(-15, 20));
  const signalStrength = Math.round(-70 + rand(-15, 10)); // RSSI: -85 ile -60 dBm arası

  return {
    batteryLevel: parseFloat(state.batteryLevel.toFixed(1)),
    animalActivity,
    bodyTemperature: parseFloat(bodyTemp.toFixed(1)),
    heartRate,
    bloodOxygenLevel: bloodOxygen,
    ruminationActivity,
    coverOpen,
    signalStrength,
    deviceIp: '192.168.1.150',
    wifiVersion: '1.2.3',
    ssid: 'Farm_SSID_Secure',
    timestamp: new Date().toISOString(),
  };
}
