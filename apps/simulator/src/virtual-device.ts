import { createHash } from 'crypto';
import { ApiClient, BootstrapResponse, OtaCheckResponse } from './api-client.js';
import { Logger } from './logger.js';
import { createInitialState, generateTelemetryData, DeviceTelemetryState } from './telemetry-model.js';
import { MqttTransport } from './transports/mqtt.js';

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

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
  /** Bootstrap yeniden deneme zamanlayicisi — stop() bunu da iptal etmeli. */
  private bootRetryTimer?: ReturnType<typeof setTimeout>;

  private running = false;
  /**
   * Her start() yeni bir "nesil" baslatir. Bekleyen asenkron adimlar (bootstrap yaniti,
   * OTA akisi) kendi nesillerini kontrol eder; stop() veya yeniden start() sonrasi eski
   * nesle ait adimlar zamanlayici kurmaz — cihaz kendi kendine yeniden baslamaz.
   */
  private generation = 0;
  private otaInProgress = false;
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
    if (this.running) return;
    this.logger.log(`Sanal cihaz başlatılıyor (Firmware: ${this.firmwareVersion}, Hardware: ${this.hardwareType})`);
    this.running = true;
    this.generation++;
    await this.boot(this.generation);
  }

  stop(): void {
    this.running = false;
    this.generation++;
    this.clearTimers();
    this.logger.log(`Sanal cihaz durduruldu.`);
  }

  private clearTimers(): void {
    if (this.telemetryTimer) clearInterval(this.telemetryTimer);
    if (this.otaTimer) clearInterval(this.otaTimer);
    if (this.otaInitialTimer) clearTimeout(this.otaInitialTimer);
    if (this.bootRetryTimer) clearTimeout(this.bootRetryTimer);
    this.telemetryTimer = undefined;
    this.otaTimer = undefined;
    this.otaInitialTimer = undefined;
    this.bootRetryTimer = undefined;
  }

  /** Bu adim hala gecerli mi (cihaz durdurulmadi / yeniden baslatilmadi). */
  private isCurrent(generation: number): boolean {
    return this.running && this.generation === generation;
  }

  private async boot(generation: number): Promise<void> {
    if (!this.isCurrent(generation)) return;
    try {
      this.logger.log(`Bootstrap isteği gönderiliyor...`);
      const config = await this.apiClient.bootstrap(this.deviceCode, this.deviceSecret);
      // Yanit beklenirken cihaz durdurulmus olabilir
      if (!this.isCurrent(generation)) return;
      this.config = config;
      this.logger.log(`Bootstrap başarılı. ConfigHash: ${config.configHash}, Protocol: ${config.protocol}, Interval: ${config.intervalSec}s`);

      this.scheduleLoops(generation);
    } catch (err) {
      if (!this.isCurrent(generation)) return;
      this.logger.error(`Bootstrap hatası (30sn sonra tekrar denenecek): ${errorMessage(err)}`);
      if (this.bootRetryTimer) clearTimeout(this.bootRetryTimer);
      this.bootRetryTimer = setTimeout(() => {
        this.bootRetryTimer = undefined;
        void this.boot(generation);
      }, 30000 / this.timeScale);
    }
  }

  private scheduleLoops(generation: number): void {
    this.clearTimers();
    if (!this.config || !this.isCurrent(generation)) return;

    // Telemetri döngüsü — ilk paketi hemen gönder (dev/demo'da 3600s beklemeden veri görünsün)
    const intervalMs = (this.config.intervalSec / this.timeScale) * 1000;
    this.logger.log(`Telemetri döngüsü zamanlandı: ${this.config.intervalSec / this.timeScale}s (${intervalMs}ms)`);
    void this.sendTelemetryStep();
    this.telemetryTimer = setInterval(() => void this.sendTelemetryStep(), intervalMs);

    // OTA kontrol döngüsü (Hızlandırmadan bağımsız, statik 30 saniyede bir).
    // İlk kontrol rastgele bir gecikmeyle (jitter) başlar — aksi halde aynı anda
    // provision edilen tüm cihazlar polling'i aynı saniyede tetikler ve rollout
    // ilerlemesi admin ekranında kademeli akmak yerine tek seferde 0'dan %100'e
    // zıplar (gerçek filo davranışını yansıtmaz).
    const otaIntervalMs = 30000;
    const initialJitterMs = Math.random() * otaIntervalMs;
    this.otaInitialTimer = setTimeout(() => {
      this.otaInitialTimer = undefined;
      if (!this.isCurrent(generation)) return;
      void this.checkOtaStep();
      this.otaTimer = setInterval(() => void this.checkOtaStep(), otaIntervalMs);
    }, initialJitterMs);
  }

  private async sendTelemetryStep(): Promise<void> {
    if (!this.config || !this.running) return;
    const generation = this.generation;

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
        // MQTT payload'u cihaz kimligini tasir — API MQTT_REQUIRE_DEVICE_AUTH ile dogrular
        await this.mqttTransport.publish(this.config.mqtt, {
          ...payload,
          deviceCode: this.deviceCode,
          deviceSecret: this.deviceSecret,
        });
        this.lastTelemetryAt = new Date().toISOString();
        this.logger.log(`Telemetri yayını başarılı.`);
      } else {
        this.logger.log(`Telemetri gönderiliyor (HTTP)...`);
        const res = await this.apiClient.sendTelemetry(this.deviceCode, this.deviceSecret, payload);
        this.lastTelemetryAt = new Date().toISOString();
        this.logger.log(`Telemetri gönderimi başarılı. Sunucu ConfigHash: ${res.configHash}`);
        await this.checkHash(res.configHash, generation);
      }
    } catch (err) {
      this.logger.error(`Telemetri gönderim hatası: ${errorMessage(err)}`);
    }
  }

  private async checkOtaStep(): Promise<void> {
    if (!this.config || !this.running || this.otaInProgress) return;
    const generation = this.generation;

    try {
      this.logger.log(`OTA güncelleme kontrolü yapılıyor...`);
      const res = await this.apiClient.checkOta(
        this.deviceCode,
        this.deviceSecret,
        this.firmwareVersion,
        this.hardwareType,
      );
      if (!this.isCurrent(generation)) return;

      await this.checkHash(res.configHash, generation);
      if (!this.isCurrent(generation)) return;

      if (res.update && res.version && res.url) {
        this.logger.log(`Yeni güncelleme bulundu: ${res.version}. Indiriliyor...`);
        await this.runOtaFlow(res, generation);
      } else {
        this.logger.log(`Cihaz güncel.`);
      }
    } catch (err) {
      this.logger.error(`OTA kontrol hatası: ${errorMessage(err)}`);
    }
  }

  private async runOtaFlow(update: OtaCheckResponse, generation: number): Promise<void> {
    const version = update.version!;
    this.otaInProgress = true;
    // Döngüleri durdur (flash sirasinda telemetri/poll yok)
    this.clearTimers();

    try {
      // 1. İndir (kimlik x-device-code / x-device-secret basliklariyla — sir URL'de tasinmaz)
      const content = await this.apiClient.downloadFirmware(update.url!, this.deviceCode, this.deviceSecret);
      this.logger.log(`Firmware dosyası indirildi (Boyut: ${content.length} bayt).`);

      // 2. Butunluk: gercek cihaz gibi SHA-256'yi dogrula; uyusmazsa flash'lama
      if (update.sha256) {
        const actual = createHash('sha256').update(content).digest('hex');
        if (actual !== update.sha256.toLowerCase()) {
          throw new Error(`SHA-256 uyuşmazlığı (beklenen ${update.sha256}, hesaplanan ${actual})`);
        }
        this.logger.log(`Firmware SHA-256 doğrulandı.`);
      }

      // 3. Flash simülasyonu (5 saniye)
      this.logger.log(`Firmware flash belleğe yazılıyor, cihaz yeniden başlatılacak (5s)...`);
      await new Promise((resolve) => setTimeout(resolve, 5000));

      // 4. Senaryoya göre başarılı veya hatalı ack ver
      if (this.state.scenario === 'ota-fail') {
        this.logger.error(`OTA senaryosu 'ota-fail' etkin. Ack FAILED veriliyor.`);
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, version, false, 'ota-fail senaryosu');
        this.logger.log(`OTA Ack hatası bildirildi. Cihaz eski firmware ile açılıyor.`);
      } else {
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, version, true);
        this.logger.log(`OTA Ack başarı bildirildi.`);
        this.firmwareVersion = version;
      }
    } catch (err) {
      this.logger.error(`OTA yükleme akışı başarısız oldu: ${errorMessage(err)}`);
      try {
        await this.apiClient.ackOta(this.deviceCode, this.deviceSecret, version, false, errorMessage(err));
      } catch (ackErr) {
        this.logger.error(`OTA ack gönderilemedi: ${errorMessage(ackErr)}`);
      }
    } finally {
      this.otaInProgress = false;
      // Yeniden bootstrap yap (reboot) — cihaz bu arada durdurulduysa boot() hicbir sey yapmaz
      await this.boot(generation);
    }
  }

  private async checkHash(serverHash: string, generation: number): Promise<void> {
    if (!this.isCurrent(generation)) return;
    if (this.config && this.config.configHash !== serverHash) {
      this.logger.log(`ConfigHash değişimi tespit edildi (Cihaz: ${this.config.configHash}, Sunucu: ${serverHash}). Yeniden bootstrap yapılıyor...`);
      await this.boot(generation);
    }
  }
}
