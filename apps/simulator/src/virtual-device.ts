import { ApiClient, BootstrapResponse } from './api-client.js';
import { Logger } from './logger.js';
import { createInitialState, generateTelemetryData, DeviceTelemetryState } from './telemetry-model.js';
import { MqttTransport } from './transports/mqtt.js';

export class VirtualDevice {
  private readonly logger: Logger;
  private readonly apiClient: ApiClient;
  private readonly mqttTransport: MqttTransport;

  private state: DeviceTelemetryState;
  private firmwareVersion: string;
  private hardwareType: string;

  private config?: BootstrapResponse;
  private telemetryTimer?: ReturnType<typeof setInterval>;
  private otaTimer?: ReturnType<typeof setInterval>;

  private otaAttempts = 0;

  constructor(
    private readonly deviceCode: string,
    private readonly deviceSecret: string,
    initialHardwareType: string,
    initialFirmwareVersion: string,
    private readonly timeScale: number = 1,
  ) {
    this.logger = new Logger(deviceCode);
    this.apiClient = new ApiClient();
    this.mqttTransport = new MqttTransport(deviceCode);
    this.firmwareVersion = initialFirmwareVersion;
    this.hardwareType = initialHardwareType;
    this.state = createInitialState('normal');
  }

  setScenario(scenario: string) {
    this.state.scenario = scenario;
    this.logger.log(`Senaryo değiştirildi: ${scenario}`);
  }

  async start(): Promise<void> {
    this.logger.log(`Sanal cihaz başlatılıyor (Firmware: ${this.firmwareVersion}, Hardware: ${this.hardwareType})`);
    await this.boot();
  }

  stop(): void {
    if (this.telemetryTimer) clearInterval(this.telemetryTimer);
    if (this.otaTimer) clearInterval(this.otaTimer);
    this.logger.log(`Sanal cihaz durduruldu.`);
  }

  private async boot(): Promise<void> {
    try {
      this.logger.log(`Bootstrap isteği gönderiliyor...`);
      const config = await this.apiClient.bootstrap(this.deviceCode, this.deviceSecret);
      this.config = config;
      this.logger.log(`Bootstrap başarılı. ConfigHash: ${config.configHash}, Protocol: ${config.protocol}, Interval: ${config.intervalSec}s`);

      this.scheduleLoops();
    } catch (err: any) {
      this.logger.error(`Bootstrap hatası (30sn sonra tekrar denenecek): ${err.message}`);
      setTimeout(() => this.boot(), 30000 / this.timeScale);
    }
  }

  private scheduleLoops(): void {
    if (this.telemetryTimer) clearInterval(this.telemetryTimer);
    if (this.otaTimer) clearInterval(this.otaTimer);

    if (!this.config) return;

    // Telemetri döngüsü
    const intervalMs = (this.config.intervalSec / this.timeScale) * 1000;
    this.logger.log(`Telemetri döngüsü zamanlandı: ${this.config.intervalSec / this.timeScale}s (${intervalMs}ms)`);
    this.telemetryTimer = setInterval(() => this.sendTelemetryStep(), intervalMs);

    // OTA kontrol döngüsü (Hızlandırmadan bağımsız, statik 30 saniyede bir)
    const otaIntervalMs = 30000;
    this.otaTimer = setInterval(() => this.checkOtaStep(), otaIntervalMs);
  }

  private async sendTelemetryStep(): Promise<void> {
    if (!this.config) return;

    // Offline senaryosunda telemetri gönderme
    if (this.state.scenario === 'offline') {
      this.logger.debug(`[OFFLINE] Telemetri gönderimi atlanıyor.`);
      return;
    }

    // Flappy (dalgalı şebeke) senaryosunda %30 ihtimalle paket düşmesi
    if (this.state.scenario === 'flappy' && Math.random() < 0.3) {
      this.logger.warn(`[FLAPPY] Şebeke dalgalanması nedeniyle telemetri paketi gönderilemedi.`);
      return;
    }

    const payload = generateTelemetryData(this.state);
    const targetType = this.config.targetType;

    try {
      if (targetType === 'mqtt' && this.config.mqtt) {
        this.logger.log(`Telemetri gönderiliyor (MQTT)...`);
        await this.mqttTransport.publish(this.config.mqtt, payload);
        this.logger.log(`Telemetri yayını başarılı.`);
      } else {
        this.logger.log(`Telemetri gönderiliyor (HTTP)...`);
        const res = await this.apiClient.sendTelemetry(this.deviceCode, this.deviceSecret, payload);
        this.logger.log(`Telemetri gönderimi başarılı. Sunucu ConfigHash: ${res.configHash}`);
        await this.checkHash(res.configHash);
      }
    } catch (err: any) {
      this.logger.error(`Telemetri gönderim hatası: ${err.message}`);
    }
  }

  private async checkOtaStep(): Promise<void> {
    if (!this.config) return;

    try {
      this.logger.log(`OTA güncelleme kontrolü yapılıyor...`);
      const res = await this.apiClient.checkOta(
        this.deviceCode,
        this.deviceSecret,
        this.firmwareVersion,
        this.hardwareType,
      );

      await this.checkHash(res.configHash);

      if (res.update && res.firmware) {
        this.logger.log(`Yeni güncelleme bulundu: ${res.firmware.version}. Indiriliyor...`);
        await this.runOtaFlow(res.firmware);
      } else {
        this.logger.log(`Cihaz güncel.`);
      }
    } catch (err: any) {
      this.logger.error(`OTA kontrol hatası: ${err.message}`);
    }
  }

  private async runOtaFlow(firmware: any): Promise<void> {
    // Döngüleri durdur
    if (this.telemetryTimer) clearInterval(this.telemetryTimer);
    if (this.otaTimer) clearInterval(this.otaTimer);

    try {
      // 1. İndir
      const content = await this.apiClient.downloadFirmware(firmware.fileUrl);
      this.logger.log(`Firmware dosyası indirildi (Boyut: ${content.length} karakter).`);

      // 2. Flash simülasyonu (5 saniye)
      this.logger.log(`Firmware flash belleğe yazılıyor, cihaz yeniden başlatılacak (5s)...`);
      await new Promise((resolve) => setTimeout(resolve, 5000));

      // 3. Senaryoya göre başarılı veya hatalı ack ver
      if (this.state.scenario === 'ota-fail') {
        this.logger.error(`OTA senaryosu 'ota-fail' etkin. Ack FAILED veriliyor.`);
        await this.apiClient.ackOta(
          this.deviceCode,
          this.deviceSecret,
          firmware.id,
          false,
          'Flash verification failed (Simulated failure)',
        );
        this.logger.log(`OTA Ack hatası bildirildi. Cihaz eski firmware ile açılıyor.`);
      } else {
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, firmware.id, true);
        this.logger.log(`OTA Ack başarı bildirildi.`);
        this.firmwareVersion = firmware.version;
      }
    } catch (err: any) {
      this.logger.error(`OTA yükleme akışı başarısız oldu: ${err.message}`);
      try {
        await this.apiClient.ackOta(
          this.deviceCode,
          this.deviceSecret,
          firmware.id,
          false,
          err.message,
        );
      } catch (ackErr: any) {
        this.logger.error(`OTA ack gönderilemedi: ${ackErr.message}`);
      }
    } finally {
      // Yeniden bootstrap yap (reboot)
      await this.boot();
    }
  }

  private async checkHash(serverHash: string): Promise<void> {
    if (this.config && this.config.configHash !== serverHash) {
      this.logger.log(`ConfigHash değişimi tespit edildi (Cihaz: ${this.config.configHash}, Sunucu: ${serverHash}). Yeniden bootstrap yapılıyor...`);
      await this.boot();
    }
  }
}
