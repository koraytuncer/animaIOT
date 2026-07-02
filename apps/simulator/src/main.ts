import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { ApiClient } from './api-client.js';
import { saveDevices, loadDevices, DeviceState } from './state.js';
import { VirtualDevice } from './virtual-device.js';
import { startWebhookListener } from './webhook-listener.js';
import { SCENARIOS, Scenario } from './scenarios.js';
import { Logger } from './logger.js';

// .env dosyasını manuel olarak oku ve process.env'ye yükle
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const parts = trimmed.split('=');
    const key = parts[0].trim();
    let val = parts.slice(1).join('=').trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

const logger = new Logger('SimulatorCLI');
const program = new Command();

program
  .name('simulator')
  .description('animalOT Filo Cihaz Simulatoru ve Test Araci');

// 1. PROVISION Komutu
program
  .command('provision')
  .description('Admin API araciligiyla toplu (bulk) cihaz olusturur ve credentials dosyasına yazar.')
  .option('--count <number>', 'Olusturulacak cihaz sayisi', '10')
  .option('--prefix <string>', 'Cihaz kodu prefixi', 'SIM')
  .option('--batch <string>', 'Cihaz kodu batch kodu', 'A')
  .option('--firm <string>', 'Otomatik atanacak Firma ID (opsiyonel)')
  .option('--hw <string>', 'Hardware Tipi (opsiyonel)', 'ESP32')
  .action(async (options: any) => {
    try {
      const email = process.env.ADMIN_EMAIL || 'admin@heyeio.com';
      const password = process.env.ADMIN_PASSWORD || 'admin123';
      const count = parseInt(options.count, 10);

      logger.log(`Admin girisi yapiliyor (${email})...`);
      const client = new ApiClient();
      const token = await client.adminLogin(email, password);
      logger.log('Giris basarili. Bulk cihaz olusturuluyor...');

      const result = await client.bulkCreateDevices(token, {
        prefix: options.prefix,
        batchCode: options.batch,
        count,
        assignedToFirmId: options.firm,
        hardwareType: options.hw,
      });

      logger.log(`API response: ${result.length} cihaz olusturuldu.`);

      const devices: DeviceState[] = result.map((d: any) => ({
        deviceCode: d.deviceCode,
        deviceSecret: d.deviceSecret,
        hardwareType: d.hardwareType || options.hw,
        firmwareVersion: d.firmwareVersion || '1.0.0',
      }));

      // Mevcut cihazları koru, çakışanları güncelle veya üzerine ekle
      const existing = loadDevices();
      const mergedMap = new Map<string, DeviceState>();
      for (const d of existing) mergedMap.set(d.deviceCode, d);
      for (const d of devices) mergedMap.set(d.deviceCode, d);

      saveDevices(Array.from(mergedMap.values()));
      logger.log(`devices.json dosyasi guncellendi. Toplam kayitli cihaz: ${mergedMap.size}`);
    } catch (err: any) {
      logger.error(`Provision hatasi: ${err.message}`);
    }
  });

// 2. RUN Komutu
program
  .command('run')
  .description('Kayitli cihazlari ayaklandirir ve telemetri yayini baslatir.')
  .option('--scenario <string>', 'Tum cihazlar icin baslangic senaryosu', 'normal')
  .option('--scale <number>', 'Zaman hizlandirma katsayisi (TIME_SCALE)', '1')
  .action(async (options: any) => {
    const devices = loadDevices();
    if (devices.length === 0) {
      logger.warn('Urun baslatilamadi: devices.json bulunamadi veya ici bos. Once "provision" komutunu calistirin.');
      return;
    }

    const timeScale = parseFloat(process.env.TIME_SCALE || options.scale);
    logger.log(`Toplam ${devices.length} cihaz yuklendi. Zaman katsayisi: ${timeScale}x`);

    const runningDevices: { code: string; instance: VirtualDevice }[] = [];

    // Cihazları başlat
    for (const d of devices) {
      // devices.json'da scenario alanı varsa onu kullan, yoksa CLI argümanını kullan
      const sc = (d as any).scenario || options.scenario;
      const vd = new VirtualDevice(
        d.deviceCode,
        d.deviceSecret,
        d.hardwareType,
        d.firmwareVersion,
        timeScale,
      );
      vd.setScenario(sc);
      runningDevices.push({ code: d.deviceCode, instance: vd });
      await vd.start();
      // Bootstrap isteklerini hafifçe yaymak için aralara küçük bekleme koy
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // devices.json dosyasını izle (scenario değişiklikleri için)
    const stateFile = path.join(process.cwd(), 'devices.json');
    logger.log(`Senaryo takibi icin ${stateFile} dosyasi izleniyor...`);

    fs.watch(stateFile, (eventType) => {
      if (eventType === 'change') {
        try {
          // Dosya yazımının tamamlanması için hafifçe bekle
          setTimeout(() => {
            const updated = loadDevices();
            for (const u of updated) {
              const runDev = runningDevices.find((r) => r.code === u.deviceCode);
              if (runDev && (u as any).scenario) {
                runDev.instance.setScenario((u as any).scenario);
              }
            }
          }, 100);
        } catch (err: any) {
          logger.error(`Dosya degisikligi okuma hatasi: ${err.message}`);
        }
      }
    });

    // Kapatma işlemi (Graceful Shutdown)
    process.on('SIGINT', () => {
      logger.log('Durdurma sinyali alindi (SIGINT). Tum sanal cihazlar kapatiliyor...');
      for (const rd of runningDevices) {
        rd.instance.stop();
      }
      process.exit(0);
    });
  });

// 3. SCENARIO Komutu
program
  .command('scenario')
  .description('Belirli bir cihazin calisma senaryosunu degistirir.')
  .argument('<deviceCode>', 'Senaryosu degistirilecek cihaz kodu')
  .argument('<scenario>', `Yeni senaryo: ${SCENARIOS.join('|')}`)
  .action((deviceCode: string, scenario: string) => {
    if (!SCENARIOS.includes(scenario as Scenario)) {
      logger.error(`Gecersiz senaryo: ${scenario}. Desteklenenler: ${SCENARIOS.join(', ')}`);
      return;
    }

    const devices = loadDevices();
    const index = devices.findIndex((d) => d.deviceCode === deviceCode);
    if (index === -1) {
      logger.error(`Cihaz bulunamadi: ${deviceCode}`);
      return;
    }

    (devices[index] as any).scenario = scenario;
    saveDevices(devices);
    logger.log(`Cihaz ${deviceCode} senaryosu '${scenario}' olarak devices.json dosyasina kaydedildi.`);
  });

// 4. WEBHOOK-LISTEN Komutu
program
  .command('webhook-listen')
  .description('Gelen imzali webhook bildirimlerini dinleyen lokal HTTP server baslatir.')
  .option('--port <number>', 'Dinleme portu', '3001')
  .argument('<secret>', 'HMAC dogrulamasinda kullanilacak Webhook Secret (whsec_...)')
  .action((secret: string, options: any) => {
    const port = parseInt(options.port, 10);
    startWebhookListener(port, secret);
  });

program.parse(process.argv);
