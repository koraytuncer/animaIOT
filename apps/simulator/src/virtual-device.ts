import { ApiClient, BootstrapResponse, OtaCheckResponse } from './api-client.js';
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
  private otaInitialTimer?: ReturnType<typeof setTimeout>;

  private running = false;
  private lastTelemetryAt: string | null = null;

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
    // Senaryo değişince hemen telemetri gönder — aksi halde intervalSec kadar beklenir.
    if (this.running && this.config) {
      void this.sendTelemetryStep();
    }
  }

  /** Kontrol sunucusu /sim/status için anlık cihaz durumu. */
  getStatus() {
    return {
      deviceCode: this.deviceCode,
      scenario: this.state.scenario,
      running: this.running,
      lastTelemetryAt: this.lastTelemetryAt,
      firmwareVersion: this.firmwareVersion,
      hardwareType: this.hardwareType,
    };
  }

  isRunning(): boolean {
    return this.running;
  }

  async start(): Promise<void> {
    this.logger.log(`Sanal cihaz başlatılıyor (Firmware: ${this.firmwareVersion}, Hardware: ${this.hardwareType})`);
    this.running = true;
    await this.boot();
  }

  stop(): void {
    if (this.telemetryTimer) clearInterval(this.telemetryTimer);
    if (this.otaTimer) clearInterval(this.otaTimer);
    if (this.otaInitialTimer) clearTimeout(this.otaInitialTimer);
    this.running = false;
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
    if (this.otaInitialTimer) clearTimeout(this.otaInitialTimer);

    if (!this.config) return;

    // Telemetri döngüsü — ilk paketi hemen gönder (dev/demo'da 3600s beklemeden veri görünsün)
    const intervalMs = (this.config.intervalSec / this.timeScale) * 1000;
    this.logger.log(`Telemetri döngüsü zamanlandı: ${this.config.intervalSec / this.timeScale}s (${intervalMs}ms)`);
    void this.sendTelemetryStep();
    this.telemetryTimer = setInterval(() => this.sendTelemetryStep(), intervalMs);

    // OTA kontrol döngüsü (Hızlandırmadan bağımsız, statik 30 saniyede bir).
    // İlk kontrol rastgele bir gecikmeyle (jitter) başlar — aksi halde aynı anda
    // provision edilen tüm cihazlar polling'i aynı saniyede tetikler ve rollout
    // ilerlemesi admin ekranında kademeli akmak yerine tek seferde 0'dan %100'e
    // zıplar (gerçek filo davranışını yansıtmaz).
    const otaIntervalMs = 30000;
    const initialJitterMs = Math.random() * otaIntervalMs;
    this.otaInitialTimer = setTimeout(() => {
      void this.checkOtaStep();
      this.otaTimer = setInterval(() => this.checkOtaStep(), otaIntervalMs);
    }, initialJitterMs);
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
        this.lastTelemetryAt = new Date().toISOString();
        this.logger.log(`Telemetri yayını başarılı.`);
      } else {
        this.logger.log(`Telemetri gönderiliyor (HTTP)...`);
        const res = await this.apiClient.sendTelemetry(this.deviceCode, this.deviceSecret, payload);
        this.lastTelemetryAt = new Date().toISOString();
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

      if (res.update && res.version && res.url) {
        this.logger.log(`Yeni güncelleme bulundu: ${res.version}. Indiriliyor...`);
        await this.runOtaFlow(res);
      } else {
        this.logger.log(`Cihaz güncel.`);
      }
    } catch (err: any) {
      this.logger.error(`OTA kontrol hatası: ${err.message}`);
    }
  }

  private async runOtaFlow(update: OtaCheckResponse): Promise<void> {
    const version = update.version!;
    // Döngüleri durdur
    if (this.telemetryTimer) clearInterval(this.telemetryTimer);
    if (this.otaTimer) clearInterval(this.otaTimer);

    try {
      // 1. İndir (indirme ucu deviceCode/deviceSecret ile auth ister)
      const content = await this.apiClient.downloadFirmware(update.url!, this.deviceCode, this.deviceSecret);
      this.logger.log(`Firmware dosyası indirildi (Boyut: ${content.length} karakter).`);

      // 2. Flash simülasyonu (5 saniye)
      this.logger.log(`Firmware flash belleğe yazılıyor, cihaz yeniden başlatılacak (5s)...`);
      await new Promise((resolve) => setTimeout(resolve, 5000));

      // 3. Senaryoya göre başarılı veya hatalı ack ver
      if (this.state.scenario === 'ota-fail') {
        this.logger.error(`OTA senaryosu 'ota-fail' etkin. Ack FAILED veriliyor.`);
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, version, false, 'ota-fail senaryosu');
        this.logger.log(`OTA Ack hatası bildirildi. Cihaz eski firmware ile açılıyor.`);
      } else {
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, version, true);
        this.logger.log(`OTA Ack başarı bildirildi.`);
        this.firmwareVersion = version;
      }
    } catch (err: any) {
      this.logger.error(`OTA yükleme akışı başarısız oldu: ${err.message}`);
      try {
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, version, false, err.message);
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
