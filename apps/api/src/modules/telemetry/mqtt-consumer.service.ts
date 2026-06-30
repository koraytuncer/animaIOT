import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mqtt from 'mqtt';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DevicesService } from '../devices/devices.service';
import { TelemetryService } from './telemetry.service';
import { RawTelemetryDto } from './dto/raw-telemetry.dto';

@Injectable()
export class MqttConsumerService implements OnModuleInit {
  private readonly logger = new Logger(MqttConsumerService.name);
  private client: mqtt.MqttClient;

  constructor(
    private config: ConfigService,
    private devicesService: DevicesService,
    private telemetryService: TelemetryService,
  ) {}

  onModuleInit() {
    const url = this.config.get<string>('MQTT_URL', 'mqtt://localhost:1883');
    const username = this.config.get<string>('MQTT_USERNAME');
    const password = this.config.get<string>('MQTT_PASSWORD');
    const tls = this.config.get<string>('MQTT_TLS') === 'true';

    this.client = mqtt.connect(url, {
      ...(username ? { username } : {}),
      ...(password ? { password } : {}),
      ...(tls ? { protocol: 'mqtts', rejectUnauthorized: true } : {}),
    });

    this.client.on('connect', () => {
      this.logger.log(`Connected to MQTT broker: ${url}`);
      this.client.subscribe('telemetry/+', (err) => {
        if (err) this.logger.error('MQTT subscribe error', err);
      });
    });

    this.client.on('message', (topic, message) => {
      this.handleMessage(topic, message).catch((err) =>
        this.logger.error(`Error processing MQTT message on ${topic}`, err),
      );
    });

    this.client.on('error', (err) => {
      this.logger.warn(`MQTT connection error: ${err.message}`);
    });
  }

  private async handleMessage(topic: string, message: Buffer) {
    // topic: telemetry/{deviceCode}
    const deviceCode = topic.split('/')[1];
    if (!deviceCode) return;

    let raw: unknown;
    try {
      raw = JSON.parse(message.toString());
    } catch {
      this.logger.warn(`Invalid JSON on topic ${topic}`);
      return;
    }

    const payload = plainToInstance(RawTelemetryDto, raw);
    const errors = await validate(payload);
    if (errors.length > 0) {
      this.logger.warn(`Invalid telemetry payload on topic ${topic}: ${errors.map((e) => e.property).join(', ')}`);
      return;
    }

    const device = await this.devicesService.findByCode(deviceCode);
    if (!device) {
      this.logger.warn(`Unknown device: ${deviceCode}`);
      return;
    }

    await this.devicesService.updateLastSeen(deviceCode);
    await this.telemetryService.saveFromMqtt(device._id, payload);
  }
}
