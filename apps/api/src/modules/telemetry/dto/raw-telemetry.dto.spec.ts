import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MqttTelemetryDto, RawTelemetryDto } from './raw-telemetry.dto';
import {
  TELEMETRY_HISTORY_MAX_RANGE_MS,
  TELEMETRY_MAX_FUTURE_MS,
  TELEMETRY_MAX_PAST_MS,
} from '../telemetry.constants';
import {
  isTelemetryTimestampAcceptable,
  parseTelemetryRange,
} from '../utils/telemetry-range.util';

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    batteryLevel: 87.5,
    animalActivity: 42,
    bodyTemperature: 38.6,
    heartRate: 72,
    bloodOxygenLevel: 97,
    ruminationActivity: 55,
    coverOpen: false,
    signalStrength: -70,
    deviceCode: 'HYO-A26-0001',
    deviceIp: '192.168.1.150',
    wifiVersion: '1.2.3',
    ssid: 'Farm_SSID',
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}

async function invalidProperties(payload: Record<string, unknown>, dto = RawTelemetryDto) {
  const errors = await validate(plainToInstance(dto, payload));
  return errors.map((error) => error.property);
}

describe('RawTelemetryDto', () => {
  it('gecerli payload hata vermez', async () => {
    expect(await invalidProperties(validPayload())).toEqual([]);
  });

  it('signalStrength opsiyoneldir', async () => {
    const payload = validPayload();
    delete (payload as Record<string, unknown>).signalStrength;
    expect(await invalidProperties(payload)).toEqual([]);
  });

  it.each([
    ['bodyTemperature', 9999],
    ['bodyTemperature', -100],
    ['heartRate', 5000],
    ['heartRate', -1],
    ['batteryLevel', 101],
    ['batteryLevel', -1],
    ['bloodOxygenLevel', 150],
    ['signalStrength', 20],
    ['animalActivity', -5],
  ])('aralik disi %s=%p reddedilir', async (field, value) => {
    expect(await invalidProperties(validPayload({ [field]: value }))).toEqual([field]);
  });

  it('sayi olmayan metrik reddedilir', async () => {
    expect(await invalidProperties(validPayload({ heartRate: '72' }))).toEqual(['heartRate']);
    expect(await invalidProperties(validPayload({ coverOpen: 'false' }))).toEqual(['coverOpen']);
  });

  it('ileri tarihli zaman damgasi reddedilir', async () => {
    const future = new Date(Date.now() + TELEMETRY_MAX_FUTURE_MS + 60_000).toISOString();
    expect(await invalidProperties(validPayload({ timestamp: future }))).toEqual(['timestamp']);
    expect(await invalidProperties(validPayload({ timestamp: '2099-01-01T00:00:00Z' }))).toEqual([
      'timestamp',
    ]);
  });

  it('kabul penceresinden eski zaman damgasi reddedilir', async () => {
    const tooOld = new Date(Date.now() - TELEMETRY_MAX_PAST_MS - 60_000).toISOString();
    expect(await invalidProperties(validPayload({ timestamp: tooOld }))).toEqual(['timestamp']);
  });

  it('tamponlanmis (pencere icindeki) eski olcum kabul edilir', async () => {
    const buffered = new Date(Date.now() - 3 * 24 * 3600_000).toISOString();
    expect(await invalidProperties(validPayload({ timestamp: buffered }))).toEqual([]);
  });

  it('ISO olmayan zaman damgasi reddedilir', async () => {
    expect(await invalidProperties(validPayload({ timestamp: 'yesterday' }))).toEqual([
      'timestamp',
    ]);
  });
});

describe('MqttTelemetryDto', () => {
  it('deviceSecret tasiyabilir ama cok uzun sir reddedilir', async () => {
    expect(
      await invalidProperties(validPayload({ deviceSecret: 'ds_abc' }), MqttTelemetryDto),
    ).toEqual([]);
    expect(
      await invalidProperties(validPayload({ deviceSecret: 'x'.repeat(500) }), MqttTelemetryDto),
    ).toEqual(['deviceSecret']);
  });
});

describe('isTelemetryTimestampAcceptable', () => {
  const now = Date.parse('2026-06-01T12:00:00Z');

  it('pencere sinirlarini uygular', () => {
    expect(isTelemetryTimestampAcceptable('2026-06-01T12:04:00Z', now)).toBe(true);
    expect(isTelemetryTimestampAcceptable('2026-06-01T12:06:00Z', now)).toBe(false);
    expect(isTelemetryTimestampAcceptable('2026-05-10T12:00:00Z', now)).toBe(true);
    expect(isTelemetryTimestampAcceptable('2026-04-01T12:00:00Z', now)).toBe(false);
    expect(isTelemetryTimestampAcceptable('not-a-date', now)).toBe(false);
  });
});

describe('parseTelemetryRange', () => {
  const now = new Date('2026-06-01T12:00:00Z');

  it('from/to verilmezse varsayilan pencereyi doner', () => {
    const range = parseTelemetryRange(undefined, undefined, now);
    expect(range.to).toEqual(now);
    expect(range.from.getTime()).toBeLessThan(now.getTime());
  });

  it('gecersiz tarihte hata firlatir', () => {
    expect(() => parseTelemetryRange('abc', undefined, now)).toThrow();
    expect(() => parseTelemetryRange(undefined, 'abc', now)).toThrow();
  });

  it('from > to ise hata firlatir', () => {
    expect(() =>
      parseTelemetryRange('2026-06-02T00:00:00Z', '2026-06-01T00:00:00Z', now),
    ).toThrow();
  });

  it('asiri genis araligi en yeni veriyi koruyacak sekilde kirpar', () => {
    const range = parseTelemetryRange('2000-01-01T00:00:00Z', '2026-06-01T00:00:00Z', now);
    expect(range.to.toISOString()).toBe('2026-06-01T00:00:00.000Z');
    expect(range.to.getTime() - range.from.getTime()).toBe(TELEMETRY_HISTORY_MAX_RANGE_MS);
  });
});
