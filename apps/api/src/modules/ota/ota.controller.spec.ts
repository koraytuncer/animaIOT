import { Readable } from 'node:stream';
import type { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { TransformInterceptor } from '../../common/interceptors/transform.interceptor';
import { DeviceRateLimitGuard } from '../device-gateway/guards/device-rate-limit.guard';
import { OtaController } from './ota.controller';
import { OtaService } from './ota.service';

const FIRMWARE_ID = '64b7f0c2a1b2c3d4e5f60718';
const FIRMWARE_BYTES = Buffer.from([0xe9, 0x00, 0x02, 0x20, 0xde, 0xad, 0xbe, 0xef]);

/**
 * OTA indirme HTTP sözleşmesi — global TransformInterceptor (main.ts ile aynı) altında
 * cihaz ham binary almalı; `{ success, data }` JSON zarfı almamalı.
 */
describe('OtaController (HTTP)', () => {
  let app: INestApplication;
  const otaService = {
    check: jest.fn(),
    acknowledgeUpdate: jest.fn(),
    getFirmwareDownload: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [OtaController],
      providers: [{ provide: OtaService, useValue: otaService }],
    })
      .overrideGuard(DeviceRateLimitGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalInterceptors(new TransformInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('firmware dosyasını zarfsız binary olarak döner', async () => {
    otaService.getFirmwareDownload.mockResolvedValue({
      stream: Readable.from([FIRMWARE_BYTES]),
      fileName: 'fw-1.2.0.bin',
      size: FIRMWARE_BYTES.length,
      range: undefined,
      checksum: 'abc123',
    });

    const res = await request(app.getHttpServer())
      .get(`/ota/firmware/${FIRMWARE_ID}/download`)
      .set('x-device-code', 'DEV-1')
      .set('x-device-secret', 'secret')
      .buffer(true)
      .parse((response, callback) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk: Buffer) => chunks.push(chunk));
        response.on('end', () => callback(null, Buffer.concat(chunks)));
      })
      .expect(200);

    expect(res.headers['content-type']).toBe('application/octet-stream');
    expect(res.headers['x-firmware-sha256']).toBe('abc123');
    expect(res.headers['content-length']).toBe(String(FIRMWARE_BYTES.length));
    expect(Buffer.compare(res.body as Buffer, FIRMWARE_BYTES)).toBe(0);
    expect(otaService.getFirmwareDownload).toHaveBeenCalledWith(
      FIRMWARE_ID,
      'DEV-1',
      'secret',
      undefined,
    );
  });

  it('Range isteğinde 206 ve Content-Range döner', async () => {
    const tail = FIRMWARE_BYTES.subarray(4);
    otaService.getFirmwareDownload.mockResolvedValue({
      stream: Readable.from([tail]),
      fileName: 'fw-1.2.0.bin',
      size: FIRMWARE_BYTES.length,
      range: { start: 4, end: FIRMWARE_BYTES.length - 1 },
      checksum: 'abc123',
    });

    const res = await request(app.getHttpServer())
      .get(`/ota/firmware/${FIRMWARE_ID}/download`)
      .set('range', 'bytes=4-')
      .buffer(true)
      .parse((response, callback) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk: Buffer) => chunks.push(chunk));
        response.on('end', () => callback(null, Buffer.concat(chunks)));
      })
      .expect(206);

    expect(res.headers['content-range']).toBe(`bytes 4-7/${FIRMWARE_BYTES.length}`);
    expect(Buffer.compare(res.body as Buffer, tail)).toBe(0);
  });

  it('JSON uçları zarfa sarılmaya devam eder', async () => {
    otaService.check.mockResolvedValue({ update: false });

    const res = await request(app.getHttpServer())
      .post('/ota/check')
      .send({ deviceCode: 'DEV-1', deviceSecret: 'secret', firmwareVersion: '1.0.0' })
      .expect(201);

    expect(res.body).toEqual({ success: true, message: '', data: { update: false } });
  });
});
