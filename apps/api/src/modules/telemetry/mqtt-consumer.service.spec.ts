import { Types } from 'mongoose';
import { MqttConsumerService } from './mqtt-consumer.service';

function payload(overrides: Record<string, unknown> = {}) {
  return {
    batteryLevel: 90,
    animalActivity: 40,
    bodyTemperature: 38.5,
    heartRate: 70,
    bloodOxygenLevel: 97,
    ruminationActivity: 50,
    coverOpen: false,
    deviceCode: 'HYO-A26-0001',
    deviceSecret: 'ds_valid_secret',
    deviceIp: '10.0.0.2',
    wifiVersion: '1.0',
    ssid: 'farm',
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}

function setup(configValues: Record<string, string> = {}) {
  const device = { _id: new Types.ObjectId(), deviceCode: 'HYO-A26-0001' };

  const config = {
    get: jest.fn((key: string, fallback?: string) => configValues[key] ?? fallback),
  };
  const devicesService = { findByCode: jest.fn().mockResolvedValue(device) };
  const deviceAuth = {
    tryAuthenticate: jest.fn((code: string, secret: string) =>
      Promise.resolve(
        code === device.deviceCode && secret === 'ds_valid_secret' ? device : null,
      ),
    ),
    syncReportedState: jest.fn().mockResolvedValue(device),
  };
  const telemetryService = { save: jest.fn().mockResolvedValue({ _id: 'saved' }) };

  const service = new MqttConsumerService(
    config as never,
    devicesService as never,
    deviceAuth as never,
    telemetryService as never,
  );

  return { service, device, devicesService, deviceAuth, telemetryService };
}

const toBuffer = (value: unknown) => Buffer.from(JSON.stringify(value));

describe('MqttConsumerService.handleMessage', () => {
  it('gecerli sir ile gelen telemetriyi kaydeder ve cihazi online isaretler', async () => {
    const { service, device, deviceAuth, telemetryService } = setup();

    const result = await service.handleMessage('telemetry/HYO-A26-0001', toBuffer(payload()));

    expect(result).toBe('saved');
    expect(deviceAuth.tryAuthenticate).toHaveBeenCalledWith('HYO-A26-0001', 'ds_valid_secret');
    expect(deviceAuth.syncReportedState).toHaveBeenCalledWith(device, {});
    expect(telemetryService.save).toHaveBeenCalledTimes(1);
    expect(telemetryService.save).toHaveBeenCalledWith(device, expect.anything());
  });

  it('sir yoksa reddeder (kimlik dogrulamasi varsayilan olarak zorunlu)', async () => {
    const { service, telemetryService, deviceAuth } = setup();
    const withoutSecret = payload();
    delete (withoutSecret as Record<string, unknown>).deviceSecret;

    const result = await service.handleMessage('telemetry/HYO-A26-0001', toBuffer(withoutSecret));

    expect(result).toBe('unauthorized');
    expect(deviceAuth.syncReportedState).not.toHaveBeenCalled();
    expect(telemetryService.save).not.toHaveBeenCalled();
  });

  it('yanlis sir ile reddeder', async () => {
    const { service, telemetryService } = setup();

    const result = await service.handleMessage(
      'telemetry/HYO-A26-0001',
      toBuffer(payload({ deviceSecret: 'ds_wrong' })),
    );

    expect(result).toBe('unauthorized');
    expect(telemetryService.save).not.toHaveBeenCalled();
  });

  it('topic ve payload cihaz kodu uyusmazsa reddeder (baska cihaz adina yazma)', async () => {
    const { service, telemetryService, deviceAuth } = setup();

    const result = await service.handleMessage(
      'telemetry/HYO-A26-0099',
      toBuffer(payload({ deviceCode: 'HYO-A26-0001' })),
    );

    expect(result).toBe('device_code_mismatch');
    expect(deviceAuth.tryAuthenticate).not.toHaveBeenCalled();
    expect(telemetryService.save).not.toHaveBeenCalled();
  });

  it('gecersiz JSON ve gecersiz payload kaydedilmez', async () => {
    const { service, telemetryService } = setup();

    expect(await service.handleMessage('telemetry/HYO-A26-0001', Buffer.from('{oops'))).toBe(
      'invalid_json',
    );
    expect(
      await service.handleMessage(
        'telemetry/HYO-A26-0001',
        toBuffer(payload({ bodyTemperature: 9999 })),
      ),
    ).toBe('invalid_payload');
    expect(await service.handleMessage('telemetry/HYO-A26-0001', toBuffer([1, 2, 3]))).toBe(
      'invalid_payload',
    );
    expect(telemetryService.save).not.toHaveBeenCalled();
  });

  it('beklenmeyen topic bicimini yok sayar', async () => {
    const { service, telemetryService } = setup();

    expect(await service.handleMessage('telemetry', toBuffer(payload()))).toBe('invalid_topic');
    expect(await service.handleMessage('other/HYO-A26-0001', toBuffer(payload()))).toBe(
      'invalid_topic',
    );
    expect(await service.handleMessage('telemetry/a/b', toBuffer(payload()))).toBe(
      'invalid_topic',
    );
    expect(telemetryService.save).not.toHaveBeenCalled();
  });

  it('ayni okuma tekrar gelirse duplicate doner', async () => {
    const { service, telemetryService } = setup();
    telemetryService.save.mockResolvedValueOnce(null);

    expect(await service.handleMessage('telemetry/HYO-A26-0001', toBuffer(payload()))).toBe(
      'duplicate',
    );
  });
});
