import * as mqtt from 'mqtt';
import { Logger } from '../logger.js';

export class MqttTransport {
  private readonly logger: Logger;

  constructor(private readonly deviceCode: string) {
    this.logger = new Logger(`MQTT:${deviceCode}`);
  }

  async publish(config: any, payload: any): Promise<void> {
    const host = config.host || 'localhost';
    const port = config.port || 1883;
    const topic = config.topic || `telemetry/${this.deviceCode}`;
    const username = config.username;
    const password = config.password;

    const brokerUrl = `mqtt://${host}:${port}`;

    return new Promise((resolve, reject) => {
      const client = mqtt.connect(brokerUrl, {
        username,
        password,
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
        client.publish(topic, JSON.stringify(payload), { qos: config.qos || 0 }, (err) => {
          client.end(true);
          if (err) {
            this.logger.error(`Publish hatasi:`, err);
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
