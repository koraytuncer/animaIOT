import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { loadDevices, saveDevices } from './state.js';
import { FleetManager } from './fleet-manager.js';
import { provisionDevices } from './commands/provision.js';
import { startControlServer } from './control-server.js';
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
// Not: varsayilanlar simulator.config.json'dan gelir (prefix=HYO vb.); CLI verilirse o kazanir.
program
  .command('provision')
  .description('Admin API araciligiyla toplu (bulk) cihaz olusturur ve credentials dosyasına yazar.')
  .option('--count <number>', 'Olusturulacak cihaz sayisi')
  .option('--prefix <string>', 'Cihaz kodu prefixi (varsayilan: simulator.config.json)')
  .option('--batch <string>', 'Cihaz kodu batch/parti kodu (varsayilan: simulator.config.json)')
  .option('--partner <string>', 'Otomatik atanacak Partner ID (opsiyonel)')
  .option('--hw <string>', 'Hardware Tipi (varsayilan: simulator.config.json)')
  .action(async (options: any) => {
    try {
      await provisionDevices(
        {
          prefix: options.prefix,
          batch: options.batch,
          count: options.count !== undefined ? parseInt(options.count, 10) : undefined,
          partnerId: options.partner,
          hw: options.hw,
        },
        logger,
      );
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
      logger.warn('Uygulama baslatilamadi: devices.json bulunamadi veya ici bos. Once "provision" komutunu calistirin.');
      return;
    }

    const timeScale = parseFloat(process.env.TIME_SCALE || options.scale);
    logger.log(`Toplam ${devices.length} cihaz yuklendi. Zaman katsayisi: ${timeScale}x`);

    const fleet = new FleetManager(timeScale);
    fleet.loadFromState();

    // devices.json'da senaryo yoksa CLI baslangic senaryosunu uygula
    for (const d of devices) {
      if (!d.scenario && options.scenario) {
        fleet.applyScenario(d.deviceCode, options.scenario);
      }
    }

    await fleet.start();

    // devices.json dosyasını izle (scenario CLI komutuyla degistirilince uygula)
    const stateFile = path.join(process.cwd(), 'devices.json');
    logger.log(`Senaryo takibi icin ${stateFile} dosyasi izleniyor...`);

    fs.watch(stateFile, (eventType) => {
      if (eventType === 'change') {
        // Dosya yazımının tamamlanması için hafifçe bekle
        setTimeout(() => {
          try {
            for (const u of loadDevices()) {
              if (u.scenario) fleet.applyScenario(u.deviceCode, u.scenario);
            }
          } catch (err: any) {
            logger.error(`Dosya degisikligi okuma hatasi: ${err.message}`);
          }
        }, 100);
      }
    });

    // Kapatma işlemi (Graceful Shutdown)
    process.on('SIGINT', () => {
      logger.log('Durdurma sinyali alindi (SIGINT). Tum sanal cihazlar kapatiliyor...');
      fleet.stopAll();
      process.exit(0);
    });
  });

// 2b. SERVE Komutu — admin panelinin kontrol edecegi HTTP sunucusu
program
  .command('serve')
  .description('Admin panelinin uzaktan kontrol edecegi simulator kontrol sunucusunu baslatir.')
  // PORT: barindirma platformlari portu env ile enjekte edebilir.
  .option('--port <number>', 'Kontrol sunucusu portu', process.env.PORT || '3005')
  .option('--scale <number>', 'Zaman hizlandirma katsayisi (TIME_SCALE)', '1')
  .action((options: any) => {
    const port = parseInt(options.port, 10);
    const timeScale = parseFloat(process.env.TIME_SCALE || options.scale);

    const fleet = new FleetManager(timeScale);
    fleet.loadFromState();
    logger.log(`Kontrol modu baslatildi (zaman katsayisi: ${timeScale}x). Cihazlar admin panelinden yonetilecek.`);

    const server = startControlServer(port, fleet);

    process.on('SIGINT', () => {
      logger.log('Durdurma sinyali alindi (SIGINT). Kapatiliyor...');
      fleet.stopAll();
      server.close();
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

    devices[index].scenario = scenario;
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
