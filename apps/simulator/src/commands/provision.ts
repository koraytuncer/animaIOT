import { ApiClient } from '../api-client.js';
import { loadSimConfig } from '../config.js';
import { loadDevices, saveDevices, DeviceState } from '../state.js';
import { Logger } from '../logger.js';

export interface ProvisionOptions {
  prefix?: string;
  batch?: string;
  count?: number;
  partnerId?: string;
  hw?: string;
}

export interface ProvisionResult {
  created: DeviceState[];
  total: number;
}

/**
 * Admin API ile toplu cihaz olusturur ve devices.json'a birlestirir.
 * CLI `provision` komutu ve kontrol sunucusu (/sim/provision) ayni mantigi paylasir.
 * Verilmeyen alanlar simulator.config.json'dan (yoksa güvenli varsayilanlardan) gelir.
 *
 * `authToken` verilirse (admin panelinin mevcut oturum token'i) o kullanilir —
 * ayri admin login gerekmez. Verilmezse (CLI) env kimlik bilgileriyle login olunur.
 */
export async function provisionDevices(
  options: ProvisionOptions = {},
  logger: Logger = new Logger('Provision'),
  authToken?: string,
): Promise<ProvisionResult> {
  const config = loadSimConfig();
  const prefix = options.prefix || config.prefix;
  const batch = options.batch || config.batchCode;
  const count = options.count ?? config.count;
  const hardwareType = options.hw || config.hardwareType;

  const client = new ApiClient();
  let token = authToken;
  if (!token) {
    // Kimlik bilgileri yalnizca ortamdan (.env) gelir — kodda varsayilan parola tutulmaz
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
      throw new Error(
        'ADMIN_EMAIL ve ADMIN_PASSWORD tanimli degil. apps/simulator/.env dosyasini olusturun (bkz. .env.example).',
      );
    }
    logger.log(`Admin girisi yapiliyor (${email})...`);
    token = await client.adminLogin(email, password);
  }

  logger.log(`Bulk cihaz olusturuluyor (${prefix}-${batch}, adet: ${count})...`);
  const result = await client.bulkCreateDevices(token, {
    prefix,
    batchCode: batch,
    count,
    assignedToPartnerId: options.partnerId,
    hardwareType,
  });

  const created: DeviceState[] = result.map((d) => ({
    deviceCode: d.deviceCode,
    deviceSecret: d.deviceSecret,
    hardwareType: d.hardwareType || hardwareType,
    firmwareVersion: d.firmwareVersion || '1.0.0',
  }));

  // Mevcut cihazlari koru, çakisanlari güncelle/üzerine ekle
  const existing = loadDevices();
  const mergedMap = new Map<string, DeviceState>();
  for (const d of existing) mergedMap.set(d.deviceCode, d);
  for (const d of created) mergedMap.set(d.deviceCode, d);

  const merged = Array.from(mergedMap.values());
  saveDevices(merged);
  logger.log(`devices.json guncellendi. Yeni: ${created.length}, toplam: ${merged.length}`);

  return { created, total: merged.length };
}
