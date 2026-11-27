/* eslint-disable no-console */
// Kullanım kılavuzu ekran görüntüleri (docs/kullanim-kilavuzu.html + docs/tanitim.html).
// Demo API + demo verisiyle çalışır (bkz. scripts/docs/README.md); CI'da koşmaz.
//
//   GUIDE_OUT=<klasör> node scripts/docs/guide-shots.mjs [all|farmer|partner|admin]
//
// Girdi: GUIDE_OUT/state.json (guide-seed.mjs çıktısı). Çıktı: GUIDE_OUT/shots/<ad>.jpg
import { mkdirSync, readFileSync } from 'node:fs';

import { chromium } from 'playwright';

const OUT = process.env.GUIDE_OUT ?? './.guide';
const API = process.env.GUIDE_API ?? 'http://localhost:3100/api';
const WEB = process.env.GUIDE_WEB ?? 'http://localhost:5183';
const ADMIN = process.env.GUIDE_ADMIN ?? 'http://localhost:5184';
const SHOTS = `${OUT}/shots`;
mkdirSync(SHOTS, { recursive: true });

const state = JSON.parse(readFileSync(`${OUT}/state.json`, 'utf8'));
const { accounts, ids } = state;

// ── Taze telemetri ───────────────────────────────────────────────────────────
// Cihazlar 2 dk veri göndermezse çevrimdışı görünür; her bölümden önce birer okuma gönderilir.
const rand = (min, max) => min + Math.random() * (max - min);
async function keepOnline() {
  const devices = [...(state.devices ?? []), ...(state.partnerDevices ?? [])];
  await Promise.all(
    devices.map((device) => {
      const fever = device.profile === 'fever';
      const body = {
        deviceCode: device.deviceCode,
        deviceSecret: device.deviceSecret,
        timestamp: new Date().toISOString(),
        deviceIp: '10.0.4.21',
        wifiVersion: '1.4.2',
        ssid: 'AHIR-AP-01',
        bodyTemperature: Number((fever ? rand(40.2, 40.8) : rand(38.5, 38.9)).toFixed(1)),
        heartRate: Math.round(fever ? rand(92, 104) : rand(64, 74)),
        bloodOxygenLevel: Math.round(rand(96, 99)),
        animalActivity: Math.round(rand(120, 320)),
        ruminationActivity: Math.round(rand(80, 220)),
        batteryLevel: Math.round(device.profile === 'low-battery' ? 11 : (device.battery ?? 90) - 6),
        signalStrength: -Math.round(rand(58, 84)),
        coverOpen: false,
      };
      return fetch(`${API}/device-gateway/telemetry`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }).catch(() => undefined);
    }),
  );
}

// ── Yardımcılar ──────────────────────────────────────────────────────────────
const VIEWPORT = { width: 1440, height: 900 };
const TALL = { width: 1440, height: 1280 };
const newPage = (browser) => browser.newPage({ locale: 'tr-TR', timezoneId: 'Europe/Istanbul', viewport: VIEWPORT });

async function shot(page, name) {
  // Bildirim balonları ve geliştirme araçları kılavuzda görünmesin.
  await page.addStyleTag({
    content: '[data-sonner-toaster], .tsqd-open-btn-container { display: none !important; }',
  });
  await page.screenshot({ path: `${SHOTS}/${name}.jpg`, type: 'jpeg', quality: 72 });
  console.log('  ✓', name);
}

async function visit(page, base, path, wait = 2200) {
  await page.goto(`${base}${path}`);
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => undefined);
  await page.waitForTimeout(wait);
}

async function signIn(page, url, creds) {
  await page.goto(url);
  await page.locator('input[type="email"]').fill(creds.email);
  await page.locator('input[type="password"]').fill(creds.password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.endsWith('/login'), { timeout: 15000 });
  await page.waitForTimeout(2500);
}

/** Sayfayı açar, düğmeye basar, açılan diyalog/paneli çeker. Düğme yoksa atlar. */
async function dialogShot(page, base, path, button, name, prepare) {
  try {
    await visit(page, base, path, 1500);
    await page.getByRole('button', { name: button }).first().click({ timeout: 5000 });
    await page.waitForTimeout(1200);
    if (prepare) await prepare(page);
    await shot(page, name);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  } catch (err) {
    console.log('  ✗', name, '—', err.message.split('\n')[0]);
  }
}

/** Listede n. satırın "Detay" düğmesine basıp açılan sayfayı çeker (kimliği state.json'da olmayan kayıtlar için). */
async function openRowDetail(page, base, path, row, name) {
  try {
    await visit(page, base, path, 1500);
    await page.locator('tbody tr').nth(row).getByRole('button', { name: 'Detay' }).click({ timeout: 5000 });
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => undefined);
    await page.waitForTimeout(4500);
    await shot(page, name);
  } catch (err) {
    console.log('  ✗', name, '—', err.message.split('\n')[0]);
  }
}

async function anonymousShots(browser, list) {
  const page = await newPage(browser);
  for (const [name, url] of list) {
    await page.goto(url);
    await page.waitForTimeout(1500);
    await shot(page, name);
  }
  await page.close();
}

// ── Çiftçi (web) ─────────────────────────────────────────────────────────────
async function farmer(browser) {
  console.log('Çiftçi paneli');
  await anonymousShots(browser, [
    ['web-login', `${WEB}/login`],
    ['web-register', `${WEB}/register`],
    ['web-forgot-password', `${WEB}/forgot-password`],
  ]);
  const page = await newPage(browser);
  await signIn(page, `${WEB}/login`, accounts.farmer);
  await keepOnline();
  for (const [name, path] of [
    ['web-dashboard', '/'],
    ['web-farms', '/farms'],
    ['web-animals', '/animals'],
    ['web-devices', '/devices'],
    ['web-settings', '/settings'],
  ]) {
    await visit(page, WEB, path);
    await shot(page, name);
  }
  // Hayvan detayı uzun bir sayfa: canlı kartlar + grafik + cihaz bilgisi tek karede görünsün.
  await page.setViewportSize(TALL);
  await visit(page, WEB, `/animals/${ids.animal}`, 4500);
  await shot(page, 'web-animal-detail');
  // Ateşli hayvan (seed'de 4. cihaz 'fever' profili) — uyarı kutusu örneği.
  await openRowDetail(page, WEB, '/animals', 3, 'web-animal-alert');
  await page.setViewportSize(VIEWPORT);
  await dialogShot(page, WEB, '/farms', 'Yeni Çiftlik', 'web-dialog-farm');
  await dialogShot(page, WEB, '/animals', 'Yeni Hayvan', 'web-dialog-animal');
  await dialogShot(page, WEB, '/devices', 'Cihaz Ekle', 'web-dialog-device-claim');
  await page.close();
}

// ── Partner (web) ────────────────────────────────────────────────────────────
async function partner(browser) {
  console.log('Partner paneli');
  await anonymousShots(browser, [
    ['partner-login', `${WEB}/partner/login`],
    ['partner-forgot-password', `${WEB}/partner/forgot-password`],
  ]);
  const page = await newPage(browser);
  await signIn(page, `${WEB}/partner/login`, accounts.partner);
  await keepOnline();
  await visit(page, WEB, '/partner/devices');
  await shot(page, 'partner-devices');
  await page.setViewportSize(TALL);
  await openRowDetail(page, WEB, '/partner/devices', 0, 'partner-device-detail');
  await page.setViewportSize(VIEWPORT);
  await visit(page, WEB, '/partner/tickets');
  await shot(page, 'partner-tickets');
  if (ids.ticket) {
    await visit(page, WEB, `/partner/tickets/${ids.ticket}`);
    await shot(page, 'partner-ticket-detail');
  }
  await visit(page, WEB, '/partner/alarm-rules');
  await shot(page, 'partner-alarm-rules');
  await visit(page, WEB, '/partner/settings');
  await shot(page, 'partner-settings');
  await dialogShot(page, WEB, '/partner/tickets', 'Yeni Talep', 'partner-dialog-ticket');
  await page.close();
}

// ── Admin ────────────────────────────────────────────────────────────────────
async function admin(browser) {
  console.log('Admin paneli');
  await anonymousShots(browser, [
    ['admin-login', `${ADMIN}/login`],
    ['admin-forgot-password', `${ADMIN}/forgot-password`],
  ]);
  const page = await newPage(browser);
  await signIn(page, `${ADMIN}/login`, accounts.admin);
  await keepOnline();
  for (const [name, path] of [
    ['admin-dashboard', '/'],
    ['admin-devices', '/devices'],
    ['admin-gateways', '/gateways'],
    ['admin-gateway-detail', `/gateways/${ids.gateway}`],
    ['admin-partners', '/partners'],
    ['admin-partner-detail', `/partners/${ids.partner}`],
    ['admin-tickets', '/tickets'],
    ['admin-ticket-detail', `/tickets/${ids.ticket}`],
    ['admin-config-profiles', '/config-profiles'],
    ['admin-firmware', '/firmware'],
    ['admin-firmware-detail', `/firmware/${ids.firmware}`],
    ['admin-ota', '/ota'],
    ['admin-ota-detail', `/ota/${ids.rollout}`],
    ['admin-alarm-rules', '/alarm-rules'],
    ['admin-users', '/admin-users'],
    ['admin-settings', '/settings'],
    ['admin-integrations', '/integrations'],
    ['admin-integration-detail', `/integrations/${ids.webhook}`],
    ['admin-audit-logs', '/audit-logs'],
    ['admin-account', '/account'],
  ]) {
    if (path.endsWith('/undefined')) continue;
    await visit(page, ADMIN, path);
    await shot(page, name);
  }
  await openRowDetail(page, ADMIN, '/devices', 3, 'admin-device-detail');
  await dialogShot(page, ADMIN, '/devices', 'Cihaz Konfigürasyonu', 'admin-dialog-device-config');
  await dialogShot(page, ADMIN, '/partners', 'Yeni Partner', 'admin-dialog-partner');
  await dialogShot(page, ADMIN, '/devices', 'Yeni Cihaz', 'admin-dialog-device');
  await dialogShot(page, ADMIN, '/firmware', 'Yeni Firmware', 'admin-dialog-firmware');
  await dialogShot(page, ADMIN, '/ota', 'Yeni OTA Başlat', 'admin-dialog-ota');
  await dialogShot(page, ADMIN, '/config-profiles', 'Yeni Profil', 'admin-dialog-config-profile');
  await dialogShot(page, ADMIN, '/gateways', 'Yeni Gateway', 'admin-dialog-gateway');
  await dialogShot(page, ADMIN, '/integrations', 'Yeni Webhook', 'admin-dialog-webhook');
  await dialogShot(page, ADMIN, '/admin-users', /Yeni Kullan/, 'admin-dialog-user');
  await page.close();
}

const which = process.argv[2] ?? 'all';
const browser = await chromium.launch();
try {
  if (which === 'all' || which === 'farmer') await farmer(browser);
  if (which === 'all' || which === 'partner') await partner(browser);
  if (which === 'all' || which === 'admin') await admin(browser);
} finally {
  await browser.close();
}
console.log(`Bitti → ${SHOTS}`);
