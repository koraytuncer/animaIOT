import * as fs from 'fs';
import * as path from 'path';

export interface SimConfig {
  count: number;
  prefix: string;
  batchCode: string;
  scenario: string;
  hardwareType: string;
}

const DEFAULT_CONFIG: SimConfig = {
  count: 10,
  prefix: 'HYO',
  batchCode: 'A',
  scenario: 'normal',
  hardwareType: 'ESP32',
};

const CONFIG_FILE = path.join(process.cwd(), 'simulator.config.json');

/**
 * simulator.config.json'i okur; eksik/okunamazsa güvenli varsayilanlara düser.
 * provision komutu ve kontrol sunucusu bu degerleri varsayilan olarak kullanir
 * (CLI/istek bir deger verirse o kazanir).
 */
export function loadSimConfig(): SimConfig {
  if (!fs.existsSync(CONFIG_FILE)) {
    return { ...DEFAULT_CONFIG };
  }
  try {
    const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SimConfig>;
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}
