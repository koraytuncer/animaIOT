import * as mqtt from 'mqtt';
import { Logger } from '../logger.js';

export interface MqttTargetConfig {
  host?: string;
  port?: number;
  topic?: string;
  username?: string;
  password?: string;
  qos?: number;
}

export class MqttTransport {
  private readonly logger: Logger;

  constructor(private readonly deviceCode: string) {
    this.logger = new Logger(`MQTT:${deviceCode}`);
  }

  /**
   * Telemetriyi `telemetry/{deviceCode}` konusuna yayinlar.
   * Payload `deviceCode` + `deviceSecret` tasimalidir: API (MQTT_REQUIRE_DEVICE_AUTH,
   * varsayilan acik) topic/payload cihaz kodunun eslesmesini ve sirri dogrular.
   * Varsayilan QoS 1 — API tarafi ayni zaman damgali tekrar teslimi yok sayar (idempotent).
   */
  async publish(config: MqttTargetConfig, payload: Record<string, unknown>): Promise<void> {
    const host = config.host || 'localhost';
    const port = config.port || 1883;
    const topic = config.topic || `telemetry/${this.deviceCode}`;
    const qos = config.qos === 0 || config.qos === 2 ? config.qos : 1;

    const brokerUrl = `mqtt://${host}:${port}`;

    return new Promise((resolve, reject) => {
      const client = mqtt.connect(brokerUrl, {
        username: config.username,
        password: config.password,
        clientId: `sim-${this.deviceCode}`,
        connectTimeout: 5000,
        reconnectPeriod: 0, // Tek seferlik publish için otomatik reconnect kapatılsın
      });

      const timeoutId = setTimeout(() => {
        client.end(true);
        reject(new Error('MQTT connection timeout'));
      }, 5000);

      client.on('connect', () => {
        clearTimeout(timeoutId);
        client.publish(topic, JSON.stringify(payload), { qos }, (err) => {
          client.end(true);
          if (err) {
            this.logger.error(`Publish hatasi: ${err.message}`);
            reject(err);
          } else {
            resolve();
          }
        });
      });

      client.on('error', (err) => {
        clearTimeout(timeoutId);
        client.end(true);
        reject(err);
      });
    });
  }
}
