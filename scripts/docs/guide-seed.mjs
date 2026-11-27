/* eslint-disable no-console */
// Kullanım kılavuzu / tanıtım ekran görüntüleri için DEMO VERİSİ.
// Yalnızca ayrı bir demo veritabanına bağlı API'ye karşı çalıştırın (bkz. scripts/docs/README.md) —
// geliştirme ya da canlı veritabanına karşı ÇALIŞTIRMAYIN: kayıt, cihaz ve telemetri üretir.
//
//   GUIDE_API=http://localhost:3100/api GUIDE_MONGO_URI=<demo veritabanı> node scripts/docs/guide-seed.mjs
//
// Çıktı: GUIDE_OUT/state.json (cihaz kimlikleri + kayıt id'leri; guide-shots.mjs bunu okur).
import { mkdirSync, writeFileSync } from 'node:fs';

const API = process.env.GUIDE_API ?? 'http://localhost:3100/api';
const OUT = process.env.GUIDE_OUT ?? './.guide';
mkdirSync(OUT, { recursive: true });

export const ACCOUNTS = {
  admin: { email: 'admin@animaiot.com', password: 'admin123' },
  partner: { email: 'partner@demo.com', password: 'partner123' },
  farmer: { email: 'mehmet@ornekciftlik.com', password: 'Demo1234!' },
};

async function call(method, path, { token, body, form, headers } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'x-lang': 'tr',
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  if (!res.ok) {
    const error = new Error(`${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
    error.status = res.status;
    throw error;
  }
  // TransformInterceptor zarfı: { data, message, ... }
  return json && typeof json === 'object' && 'data' in json ? json.data : json;
}

/** Hata olursa yazar ve devam eder — demo verisinin bir parçası eksik kalsa da betik bitsin. */
async function attempt(label, fn) {
  try {
    const result = await fn();
    console.log('  ✓', label);
    return result;
  } catch (err) {
    console.log('  ✗', label, '—', err.message);
    return undefined;
  }
}

const login = async (path, creds, headers) => (await call('POST', path, { body: creds, headers })).access_token;

// ── Telemetri üretimi ────────────────────────────────────────────────────────
const rand = (min, max) => min + Math.random() * (max - min);
const round = (value, digits = 1) => Number(value.toFixed(digits));

/** Bir cihaz için gerçekçi okuma: gündüz hareketli, gece geviş; pil yavaşça düşer. */
function reading(device, at, index, total) {
  const hour = at.getHours() + at.getMinutes() / 60;
  const day = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI)); // 06–18 arası tepe
  const progress = index / total;
  const fever = device.profile === 'fever' && progress > 0.94;
  const lowBattery = device.profile === 'low-battery';
  return {
    deviceCode: device.deviceCode,
    deviceSecret: device.deviceSecret,
    timestamp: at.toISOString(),
    deviceIp: device.ip ?? '10.0.4.21',
    wifiVersion: '1.4.2',
    ssid: 'AHIR-AP-01',
    bodyTemperature: round(fever ? rand(40.2, 40.8) : 38.5 + day * 0.3 + rand(-0.15, 0.15)),
    heartRate: Math.round(fever ? rand(92, 104) : 62 + day * 10 + rand(-4, 4)),
    bloodOxygenLevel: Math.round(rand(96, 99)),
    animalActivity: Math.round(day * rand(180, 420) + rand(5, 30)),
    ruminationActivity: Math.round((1 - day) * rand(280, 460) + rand(20, 60)),
    batteryLevel: Math.round(lowBattery ? 34 - progress * 23 : device.battery - progress * 6),
    signalStrength: -Math.round(rand(58, 84)),
    coverOpen: false,
  };
}

async function sendHistory(devices, { days, stepMinutes }) {
  const now = Date.now();
  const total = Math.floor((days * 24 * 60) / stepMinutes);
  let sent = 0;
  for (let i = total; i >= 0; i -= 1) {
    const at = new Date(now - i * stepMinutes * 60_000);
    await Promise.all(
      devices.map((device) =>
        call('POST', '/device-gateway/telemetry', { body: reading(device, at, total - i, total) })
          .then(() => (sent += 1))
          .catch((err) => {
            if (sent === 0) console.log('  ✗ telemetri —', err.message);
          }),
      ),
    );
  }
  return sent;
}

// ── Akış ────────────────────────────────────────────────────────────────────
console.log(`Demo verisi → ${API}`);
const state = { accounts: ACCOUNTS, devices: [], ids: {} };

const admin = await login('/auth/login', ACCOUNTS.admin);

console.log('Admin: partnerlar, cihazlar, profiller');
const partners = (await call('GET', '/admin/partners', { token: admin })) ?? [];
const partnerList = Array.isArray(partners) ? partners : (partners.items ?? []);
const demoPartner = partnerList.find((p) => p.email === ACCOUNTS.partner.email);
state.ids.partner = demoPartner?._id;

const anadolu = await attempt('partner: Anadolu Süt Çiftlikleri', () =>
  call('POST', '/admin/partners', {
    token: admin,
    body: {
      name: 'Anadolu Süt Çiftlikleri A.Ş.',
      contactFirstName: 'Zeynep',
      contactLastName: 'Arslan',
      email: 'zeynep@anadolusut.example',
      phone: '+905321112233',
      password: 'Demo1234!',
    },
  }),
);
if (anadolu?._id) {
  await attempt('partner onayı', () => call('POST', `/admin/partners/${anadolu._id}/approve`, { token: admin }));
}
await attempt('partner: Trakya Besi Tarım', () =>
  call('POST', '/admin/partners', {
    token: admin,
    body: {
      name: 'Trakya Besi Tarım Ltd.',
      contactFirstName: 'Hakan',
      contactLastName: 'Demirtaş',
      email: 'hakan@trakyabesi.example',
      phone: '+905334445566',
      password: 'Demo1234!',
    },
  }),
);

const bulk = await attempt('toplu cihaz üretimi (12 adet)', () =>
  call('POST', '/admin/devices/bulk', {
    token: admin,
    body: { prefix: 'ANM', batchCode: '2611', count: 12, hardwareType: 'STM32F4' },
  }),
);
// Ham kimlik bilgileri (deviceSecret, pairingCode) yalnızca bu yanıtta, issuedCredentials içinde döner.
const created = bulk?.devices ?? [];
const credentials = new Map((bulk?.issuedCredentials ?? []).map((c) => [c.deviceCode, c]));
created.forEach((d, i) =>
  state.devices.push({
    id: d._id,
    deviceCode: d.deviceCode,
    deviceSecret: credentials.get(d.deviceCode)?.deviceSecret,
    pairingCode: credentials.get(d.deviceCode)?.pairingCode,
    battery: 96 - i * 4,
  }),
);

if (anadolu?._id && created.length >= 12) {
  await attempt('4 cihaz Anadolu Süt partnerına atandı', () =>
    call('POST', `/admin/partners/${anadolu._id}/assign-devices`, {
      token: admin,
      body: { deviceIds: created.slice(8, 12).map((d) => d._id) },
    }),
  );
}

const profile = await attempt('config profili: Standart HTTP', () =>
  call('POST', '/admin/config-profiles', {
    token: admin,
    body: {
      profileName: 'Standart HTTP — 15 dk',
      description: 'Ahır içi Wi-Fi kapsamasındaki tasmalar için varsayılan profil',
      protocol: 'http',
      targetType: 'http',
      targetEndpoint: 'https://api.animaiot.example/api/device-gateway/telemetry',
      intervalSec: 900,
      retry: 3,
      timeoutSec: 15,
    },
  }),
);
state.ids.configProfile = profile?._id;
await attempt('config profili: LoRa Mera', () =>
  call('POST', '/admin/config-profiles', {
    token: admin,
    body: {
      profileName: 'LoRa Mera — 30 dk',
      description: 'Merada otlayan sürüler; gateway üzerinden düşük güç tüketimi',
      protocol: 'lora',
      targetType: 'mqtt',
      intervalSec: 1800,
      lora: { gateway: 'GW-MERA-01', frequency: 868, spreadingFactor: 9 },
    },
  }),
);

for (const gateway of [
  { gatewayCode: 'GW-AHIR-01', name: 'Merkez Ahır Gateway', frequency: 868, location: { lat: 39.648, lng: 27.882, address: 'Balıkesir, Altıeylül' } },
  { gatewayCode: 'GW-MERA-01', name: 'Kuzey Mera Gateway', frequency: 868, location: { lat: 40.215, lng: 28.357, address: 'Bursa, Karacabey' } },
]) {
  const g = await attempt(`gateway: ${gateway.name}`, () => call('POST', '/admin/gateways', { token: admin, body: gateway }));
  state.ids.gateway ??= g?._id;
}

const webhook = await attempt('webhook aboneliği', () =>
  call('POST', '/admin/webhooks', {
    token: admin,
    body: {
      name: 'Sürü Yönetim Sistemi',
      url: 'https://erp.ornekciftlik.example/hooks/animaiot',
      events: ['device.online', 'device.offline', 'alarm.triggered'],
      isActive: true,
    },
  }),
);
state.ids.webhook = webhook?._id;

await attempt('admin kullanıcısı: Elif Kaya (destek)', () =>
  call('POST', '/admin/users', {
    token: admin,
    body: { firstName: 'Elif', lastName: 'Kaya', email: 'elif.kaya@animaiot.com', password: 'Demo1234!', role: 'support' },
  }),
);

console.log('Firmware');
for (const fw of [
  { version: '1.0.0', releaseNote: 'İlk kararlı sürüm' },
  { version: '1.1.0', releaseNote: 'Pil tüketimi iyileştirmesi, geviş ölçümünde gürültü filtresi' },
]) {
  const form = new FormData();
  form.set('version', fw.version);
  form.set('hardwareType', 'STM32F4');
  form.set('releaseNote', fw.releaseNote);
  form.set('channel', 'stable');
  form.set('file', new Blob([Buffer.from(`ANIMAIOT-DEMO-FW-${fw.version}-`.repeat(512))]), `animaiot-${fw.version}.bin`);
  const uploaded = await attempt(`firmware ${fw.version}`, () => call('POST', '/admin/firmware', { token: admin, form }));
  if (uploaded?._id) state.ids.firmware = uploaded._id;
}
if (state.ids.firmware && state.ids.partner) {
  const rollout = await attempt('rollout: 1.1.0 → Demo Hayvancılık', () =>
    call('POST', `/admin/firmware/${state.ids.firmware}/rollout`, {
      token: admin,
      body: { firmwareId: state.ids.firmware, targetType: 'partners', target: { partnerIds: [state.ids.partner] } },
    }),
  );
  state.ids.rollout = rollout?._id ?? rollout?.rollout?._id;
}

console.log('Çiftçi: kayıt, çiftlikler, hayvanlar');
let farmer = await attempt('çiftçi kaydı', async () =>
  (
    await call('POST', '/auth/register', {
      body: {
        firstName: 'Mehmet',
        lastName: 'Yılmaz',
        email: ACCOUNTS.farmer.email,
        phone: '+905301234567',
        password: ACCOUNTS.farmer.password,
        country: 'TR',
        language: 'tr',
        accountType: 'individual',
      },
    })
  ).access_token,
);
farmer ??= await login('/auth/login', ACCOUNTS.farmer);

const taxonomy = await attempt('şehir listesi', () => call('GET', '/cities?countryCode=TR', { token: farmer }));
const cities = taxonomy?.cities ?? taxonomy ?? [];
// Şehir/ilçe etiketleri büyük harflidir (BALIKESİR) — Türkçe büyük harfe çevirerek eşleştir.
const same = (a, b) => String(a ?? '').toLocaleUpperCase('tr') === String(b ?? '').toLocaleUpperCase('tr');
const cityOf = (name) => cities.find((c) => same(c.label ?? c.name, name)) ?? cities[0];
const districtOf = (city, name) => {
  const list = city?.districts ?? (taxonomy?.districts ?? []).filter((d) => d.cityId === city?._id);
  return (list.find((d) => same(d.label ?? d.name, name)) ?? list[0])?._id;
};

const farms = [];
for (const [name, cityName, districtName] of [
  ['Yılmaz Süt Çiftliği', 'Balıkesir', 'Altıeylül'],
  ['Karacabey Besi Çiftliği', 'Bursa', 'Karacabey'],
]) {
  const city = cityOf(cityName);
  const farm = await attempt(`çiftlik: ${name}`, () =>
    call('POST', '/farms', { token: farmer, body: { name, cityId: city?._id, districtId: districtOf(city, districtName) } }),
  );
  if (farm?._id) farms.push(farm);
}
state.ids.farm = farms[0]?._id;

const ANIMALS = [
  ['TR100000481201', 'Sarıkız', 'female', 'holstein', '2021-03-14', 0],
  ['TR100000481202', 'Boncuk', 'female', 'holstein', '2020-11-02', 0],
  ['TR100000481203', 'Pamuk', 'female', 'jersey', '2022-01-27', 0],
  ['TR100000481204', 'Çiçek', 'female', 'holstein', '2019-08-19', 0],
  ['TR100000481205', 'Benekli', 'female', 'brown_swiss', '2021-06-08', 0],
  ['TR100000481206', 'Yıldız', 'female', 'jersey', '2022-09-30', 0],
  ['TR160000732101', 'Karabaş', 'male', 'holstein', '2023-02-11', 1],
  ['TR160000732102', 'Fındık', 'male', 'brown_swiss', '2023-04-05', 1],
  ['TR160000732103', 'Ceylan', 'female', 'holstein', '2022-12-17', 1],
  ['TR160000732104', 'Maviş', 'female', 'jersey', '2023-05-23', 1],
];
const animals = [];
for (const [earTag, name, gender, breed, birthDate, farmIndex] of ANIMALS) {
  if (!farms[farmIndex]) continue;
  const animal = await attempt(`hayvan: ${name}`, () =>
    call('POST', '/animals', {
      token: farmer,
      body: { farmId: farms[farmIndex]._id, earTag, name, gender, animalType: 'sigirlar', breed, birthDate },
    }),
  );
  if (animal?._id) animals.push({ ...animal, farmIndex });
}
state.ids.animal = animals[0]?._id;

console.log('Cihaz sahiplenme + hayvan ataması');
const farmerDevices = state.devices.slice(0, 8);
for (const [i, device] of farmerDevices.entries()) {
  const animal = animals[i];
  const farm = farms[animal?.farmIndex ?? 0];
  if (!farm) continue;
  const claimed = await attempt(`cihaz sahiplenme: ${device.deviceCode}`, () =>
    call('POST', '/devices/claim', {
      token: farmer,
      body: { farmId: farm._id, deviceCode: device.deviceCode, pairingCode: device.pairingCode },
    }),
  );
  // Son iki cihaz atanmamış kalır: "boşta cihaz" durumu da kılavuzda görünsün.
  if (claimed && animal && i < 6) {
    await attempt(`atama: ${device.deviceCode} → ${animal.name}`, () =>
      call('POST', '/assignments', { token: farmer, body: { animalId: animal._id, deviceId: device.id } }),
    );
  }
}
// Kılavuzda alarm örnekleri görünsün: bir hayvanda ateş, bir cihazda zayıf pil.
if (farmerDevices[3]) farmerDevices[3].profile = 'fever';
if (farmerDevices[4]) farmerDevices[4].profile = 'low-battery';

console.log('Partner: destek talepleri, alarm kuralı');
const partnerToken = await attempt('partner girişi', () =>
  login('/partners/login', ACCOUNTS.partner, { 'x-auth-session': 'partner' }),
);
if (partnerToken) {
  for (const ticket of [
    { subject: 'Tasma pil ömrü beklenenden kısa', message: 'STM32-SN-1002 kodlu cihaz iki haftada %40 pil kaybetti. Ölçüm aralığını değiştirmemiz gerekir mi?', priority: 'high' },
    { subject: 'Webhook imzası doğrulanamıyor', message: 'x-animaiot-signature başlığını gövdenin ham baytlarıyla doğruluyoruz ancak eşleşmiyor. Örnek kod paylaşabilir misiniz?', priority: 'normal' },
    { subject: 'Yeni çiftlik için 50 cihaz talebi', message: 'Ocak ayında devreye girecek tesisimiz için 50 adet tasma siparişi vermek istiyoruz.', priority: 'low' },
  ]) {
    await attempt(`destek talebi: ${ticket.subject}`, () => call('POST', '/partners/tickets', { token: partnerToken, body: ticket }));
  }
  await attempt('partner alarm kuralı', () =>
    call('PUT', '/partners/alarm-rules', {
      token: partnerToken,
      body: { thresholds: { bodyTemperatureMin: 37.5, bodyTemperatureMax: 39.8, heartRateMin: 45, heartRateMax: 95, batteryMin: 20, coverOpenAlert: true } },
    }),
  );
}
const tickets = await attempt('talep listesi', () => call('GET', '/admin/tickets', { token: admin }));
const ticketList = Array.isArray(tickets) ? tickets : (tickets?.items ?? []);
state.ids.ticket = ticketList[0]?._id;
if (ticketList[1]?._id) {
  await attempt('talep yanıtı', () =>
    call('PUT', `/admin/tickets/${ticketList[1]._id}`, {
      token: admin,
      body: { status: 'in_progress', adminResponse: 'İmza, gövdenin ham baytları üzerinden HMAC-SHA256 ile hesaplanır. Örnek doğrulama kodunu dokümantasyona ekledik.' },
    }),
  );
}

// Demo partner cihazları (migration seed'i; sırları sabittir)
const partnerDevices = [1, 2, 3, 4].map((n) => ({
  deviceCode: `STM32-SN-100${n}`,
  deviceSecret: `ds_demo_stm32_sn_100${n}_secret000${n}`,
  battery: 90 - n * 9,
  profile: n === 2 ? 'low-battery' : undefined,
}));
state.partnerDevices = partnerDevices;

// Hayvan geçmiş grafiği yalnızca atama penceresindeki telemetriyi gösterir. Atamalar az önce yapıldığı için
// 7 günlük geçmişin grafikte görünmesi adına atama başlangıçları demo veritabanında geriye çekilir.
// Bunun API ucu yoktur; GUIDE_MONGO_URI verilmezse adım atlanır (grafik yalnızca yeni okumaları gösterir).
const HISTORY_DAYS = 7;
if (process.env.GUIDE_MONGO_URI) {
  await attempt('atama başlangıçları geriye çekildi', async () => {
    const { MongoClient } = await import('mongodb');
    const client = await MongoClient.connect(process.env.GUIDE_MONGO_URI);
    try {
      const startDate = new Date(Date.now() - (HISTORY_DAYS + 1) * 86_400_000);
      await client.db().collection('assignments').updateMany({ endDate: null }, { $set: { startDate } });
    } finally {
      await client.close();
    }
  });
}

console.log(`Telemetri geçmişi (${HISTORY_DAYS} gün, 30 dk aralık) — biraz sürer`);
const sent = await sendHistory([...farmerDevices, ...partnerDevices], { days: HISTORY_DAYS, stepMinutes: 30 });
console.log(`  ✓ ${sent} okuma yazıldı`);

writeFileSync(`${OUT}/state.json`, JSON.stringify(state, null, 2));
console.log(`Bitti → ${OUT}/state.json`);
