import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mqtt from 'mqtt';
import { hostname } from 'os';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DevicesService } from '../devices/devices.service';
import { DeviceAuthService } from '../devices/services/device-auth.service';
import type { DeviceDocument } from '../devices/device.schema';
import { TelemetryService } from './telemetry.service';
import { MqttTelemetryDto } from './dto/raw-telemetry.dto';

const TELEMETRY_TOPIC = 'telemetry/+';
/** Ayni anda islenen en fazla MQTT mesaji — asilirsa ack geciktirilir (broker'a backpressure). */
const DEFAULT_MAX_IN_FLIGHT = 32;

export type MqttIngestResult =
  | 'saved'
  | 'duplicate'
  | 'invalid_topic'
  | 'invalid_json'
  | 'invalid_payload'
  | 'device_code_mismatch'
  | 'unauthorized'
  | 'unknown_device';

/**
 * MQTT telemetri tuketicisi (`telemetry/{deviceCode}`).
 *
 * Guvenlik: broker'a yayin yapabilen herkes baska cihaz adina veri yazamasin diye
 * payload `deviceSecret` tasimak zorundadir ve HTTP yolu ile ayni DeviceAuthService
 * uzerinden dogrulanir. Topic'teki ve payload'daki deviceCode ayni olmalidir.
 * `MQTT_REQUIRE_DEVICE_AUTH=false` yalnizca broker tarafinda cihaz-basi kimlik + topic
 * ACL'i (telemetry/%u) zorunlu tutuluyorsa kullanilmalidir.
 *
 * Coklu instance: `$share/<grup>/telemetry/+` paylasimli aboneligi sayesinde her mesaj
 * yalnizca bir API instance'ina teslim edilir (aksi halde N kopya satir/alarm/webhook).
 */
@Injectable()
export class MqttConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttConsumerService.name);
  private client?: mqtt.MqttClient;
  private requireDeviceAuth = true;
  private maxInFlight = DEFAULT_MAX_IN_FLIGHT;
  private inFlight = 0;
  /** Esik dolunca bekletilen ack callback'leri (FIFO). */
  private readonly pendingAcks: Array<() => void> = [];

  constructor(
    private readonly config: ConfigService,
    private readonly devicesService: DevicesService,
    private readonly deviceAuth: DeviceAuthService,
    private readonly telemetryService: TelemetryService,
  ) {}

  onModuleInit() {
    const url = this.config.get<string>('MQTT_URL', 'mqtt://localhost:1883');
    const username = this.config.get<string>('MQTT_USERNAME');
    const password = this.config.get<string>('MQTT_PASSWORD');
    const tls = this.config.get<string>('MQTT_TLS') === 'true';
    const sharedGroup = this.config
      .get<string>('MQTT_SHARED_GROUP', 'animaiot-api')
      .trim();
    // Kalici oturum icin instance basina SABIT client id (ayni id iki instance'ta olursa broker birini dusurur).
    // `MQTT_CLIENT_ID=` bos tanimliysa get() varsayilani degil '' doner — bos deger de otomatik id'ye duser.
    const clientId =
      this.config.get<string>('MQTT_CLIENT_ID')?.trim() ||
      `animaiot-api-${hostname()}`;
    const maxInFlight = Number(
      this.config.get<string>('MQTT_MAX_IN_FLIGHT', String(DEFAULT_MAX_IN_FLIGHT)),
    );
    if (Number.isFinite(maxInFlight) && maxInFlight > 0) {
      this.maxInFlight = maxInFlight;
    }
    this.requireDeviceAuth =
      this.config.get<string>('MQTT_REQUIRE_DEVICE_AUTH', 'true') !== 'false';

    if (!this.requireDeviceAuth) {
      this.logger.warn(
        'MQTT_REQUIRE_DEVICE_AUTH=false — MQTT telemetrisi cihaz sirri dogrulanmadan kabul ediliyor. ' +
          'Broker tarafinda cihaz-basi kimlik + topic ACL yoksa bu guvensizdir.',
      );
    }

    const topic = sharedGroup
      ? `$share/${sharedGroup}/${TELEMETRY_TOPIC}`
      : TELEMETRY_TOPIC;

    const client = mqtt.connect(url, {
      clientId,
      // Kalici oturum: API yeniden baslarken gelen QoS 1 mesajlari broker'da bekler
      clean: false,
      reconnectPeriod: 5000,
      ...(username ? { username } : {}),
      ...(password ? { password } : {}),
      ...(tls ? { protocol: 'mqtts', rejectUnauthorized: true } : {}),
    });
    this.client = client;

    client.on('connect', () => {
      this.logger.log(`Connected to MQTT broker: ${url} (clientId: ${clientId})`);
      client.subscribe(topic, { qos: 1 }, (err) => {
        if (err) this.logger.error(`MQTT subscribe error (${topic})`, err);
        else this.logger.log(`MQTT subscribed: ${topic} (QoS 1)`);
      });
    });

    // handleMessage: callback cagrilana kadar mqtt.js sonraki paketi islemez ve PUBACK
    // gondermez. Esik altindayken hemen ack'lenir; esik dolunca ack bekletilerek
    // broker'a backpressure uygulanir (sinirsiz es zamanli DB yazimi olmaz).
    client.handleMessage = (packet, callback) => {
      if (packet.cmd !== 'publish') {
        callback();
        return;
      }
      const payload = Buffer.isBuffer(packet.payload)
        ? packet.payload
        : Buffer.from(packet.payload);

      this.inFlight++;
      this.handleMessage(packet.topic, payload)
        .catch((err) =>
          this.logger.error(
            `Error processing MQTT message on ${packet.topic}`,
            err instanceof Error ? err.stack : String(err),
          ),
        )
        .finally(() => {
          this.inFlight--;
          this.pendingAcks.shift()?.();
        });

      if (this.inFlight < this.maxInFlight) callback();
      else this.pendingAcks.push(() => callback());
    };

    client.on('reconnect', () => this.logger.warn('MQTT reconnecting...'));
    client.on('error', (err) => {
      this.logger.warn(`MQTT connection error: ${err.message}`);
    });
  }

  async onModuleDestroy() {
    const client = this.client;
    if (!client) return;
    this.client = undefined;
    try {
      await client.endAsync();
    } catch (err) {
      this.logger.warn(
        `MQTT kapatma hatasi: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  /** Broker baglanti durumu — health/readiness gostergeleri icin. */
  isConnected(): boolean {
    return this.client?.connected ?? false;
  }

  /** Tek bir MQTT mesajini isler. Test edilebilirlik icin public; sonucu doner. */
  async handleMessage(topic: string, message: Buffer): Promise<MqttIngestResult> {
    // topic: telemetry/{deviceCode}
    const parts = topic.split('/');
    const deviceCode = parts.length === 2 && parts[0] === 'telemetry' ? parts[1] : '';
    if (!deviceCode) return 'invalid_topic';

    let raw: unknown;
    try {
      raw = JSON.parse(message.toString());
    } catch {
      this.logger.warn(`Invalid JSON on topic ${topic}`);
      return 'invalid_json';
    }

    const payload = plainToInstance(MqttTelemetryDto, raw);
    const errors =
      payload && typeof payload === 'object' && !Array.isArray(payload)
        ? await validate(payload)
        : [{ property: 'payload' }];
    if (errors.length > 0) {
      this.logger.warn(
        `Invalid telemetry payload on topic ${topic}: ${errors.map((e) => e.property).join(', ')}`,
      );
      return 'invalid_payload';
    }

    // Topic ve payload ayni cihazi gostermeli — baska cihazin topic'ine yazmayi engeller
    if (payload.deviceCode !== deviceCode) {
      this.logger.warn(
        `MQTT deviceCode uyusmazligi (topic: ${deviceCode}, payload: ${payload.deviceCode})`,
      );
      return 'device_code_mismatch';
    }

    let device: DeviceDocument | null;
    if (this.requireDeviceAuth) {
      device = payload.deviceSecret
        ? await this.deviceAuth.tryAuthenticate(deviceCode, payload.deviceSecret)
        : null;
      if (!device) {
        // Cihazin var olup olmadigi loga yazilir ama sir asla yazilmaz
        this.logger.warn(`MQTT kimlik dogrulamasi basarisiz: ${deviceCode}`);
        return 'unauthorized';
      }
    } else {
      device = await this.devicesService.findByCode(deviceCode);
      if (!device) {
        this.logger.warn(`Unknown device: ${deviceCode}`);
        return 'unknown_device';
      }
    }

    // HTTP yolu ile ayni: lastSeenAt/status guncellenir, offline→online gecisinde device.online webhook'u atilir
    await this.deviceAuth.syncReportedState(device, {});
    const saved = await this.telemetryService.save(device, payload);
    return saved ? 'saved' : 'duplicate';
  }
}
