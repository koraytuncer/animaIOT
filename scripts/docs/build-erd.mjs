/* eslint-disable no-console */
// Teknik dokümantasyondaki veritabanı (ER) diyagramları — elle çizilmiş yerleşim, şemalarla elle senkron tutulur.
// Şema değişince ilgili kutu/alanı güncelleyip çalıştırın: node scripts/docs/build-erd.mjs
// Çıktı docs/teknik-dokumantasyon.html içindeki <!-- ERD:<ad> --> ... <!-- /ERD --> bloklarına yazılır.
import { readFileSync, writeFileSync } from 'node:fs';

const DOC = process.argv[2] ?? 'docs/teknik-dokumantasyon.html';
const W = 200;
const COL = [20, 260, 500, 740];
const HEAD = 30;
const ROW = 18;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function boxH(n) {
  return HEAD + ROW * n + 10;
}

function renderBox(b) {
  const x = COL[b.c];
  const h = boxH(b.f.length);
  const out = [];
  out.push(`<g class="erd-box${b.ref ? ' ref' : ''}">`);
  out.push(`<rect x="${x}" y="${b.y}" width="${W}" height="${h}" rx="8"/>`);
  out.push(`<path class="erd-head" d="M${x} ${b.y + HEAD}h${W}"/>`);
  out.push(`<text class="erd-title" x="${x + 10}" y="${b.y + 20}">${esc(b.t)}</text>`);
  if (b.tag) out.push(`<text class="erd-tag" x="${x + W - 10}" y="${b.y + 20}" text-anchor="end">${esc(b.tag)}</text>`);
  b.f.forEach(([name, note, kind], i) => {
    const y = b.y + HEAD + ROW * i + 17;
    out.push(`<text class="erd-f${kind ? ' ' + kind : ''}" x="${x + 10}" y="${y}">${esc(name)}</text>`);
    if (note) out.push(`<text class="erd-n${kind === 'fk' ? ' fk' : ''}" x="${x + W - 10}" y="${y}" text-anchor="end">${esc(note)}</text>`);
  });
  out.push('</g>');
  return out.join('');
}

function renderEdge(e) {
  const d = e.p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return `<path class="erd-e${e.dash ? ' dash' : ''}" d="${d}" marker-end="url(#${e.id}-arrow)"/>`;
}

function svg(id, title, height, boxes, edges) {
  return [
    `<figure class="erd"><svg viewBox="0 0 960 ${height}" role="img" aria-labelledby="${id}-t">`,
    `<title id="${id}-t">${esc(title)}</title>`,
    `<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="erd-ah"/></marker></defs>`,
    edges.map((e) => renderEdge({ ...e, id })).join(''),
    boxes.map(renderBox).join(''),
    '</svg></figure>',
  ].join('\n');
}

// ── 1) Çekirdek: sahiplik, cihaz, telemetri, alarm ───────────────────────────
const core = svg(
  'erd-core',
  'Çekirdek koleksiyonlar: kullanıcı, partner, çiftlik, hayvan, cihaz, atama, telemetri ve alarm ilişkileri',
  760,
  [
    { c: 0, y: 40, t: 'users', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['email', 'partial unique'], ['accountType', '3 hesap tipi'], ['role', 'yalnız admin'], ['partnerId', '→ partners', 'fk'], ['companyCityId', '→ cities', 'fk']] },
    { c: 1, y: 40, t: 'cities', tag: 'seed', f: [['_id', 'PK', 'pk'], ['countryCode', ''], ['code', '{countryCode,code} unique'], ['districts[]', 'gömülü']] },
    { c: 2, y: 40, t: 'partners', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['name', ''], ['email', 'partial unique'], ['apiKey', 'SHA-256 özeti'], ['status', ''], ['cityId', '→ cities', 'fk']] },
    { c: 3, y: 40, t: 'alarmrules', f: [['scope', 'system|partner|farm|device'], ['entityId', 'partner|farm|device', 'fk'], ['thresholds', 'gömülü eşikler'], ['enabled', '']] },
    { c: 0, y: 236, t: 'farms', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['name', ''], ['userId', '→ users', 'fk'], ['cityId', '→ cities', 'fk']] },
    { c: 2, y: 236, t: 'devices', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['deviceCode', 'partial unique'], ['status', ''], ['lastSeenAt', ''], ['farmId', '→ farms', 'fk'], ['assignedToPartnerId', '→ partners', 'fk'], ['currentFirmwareId', '→ OTA', 'fk'], ['configProfileId', '→ OTA', 'fk']] },
    { c: 3, y: 236, t: 'alarms', f: [['type · metric', ''], ['value · threshold', ''], ['status', 'aktif|çözüldü'], ['deviceId', '→ devices', 'fk'], ['animalId', 'denormalize', 'fk'], ['farmId', 'denormalize', 'fk'], ['partnerId', 'denormalize', 'fk'], ['resolvedAt', '']] },
    { c: 0, y: 468, t: 'animals', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['earTag', 'partial unique'], ['animalType', 'kod → animaltypes'], ['breed', 'kod'], ['status', ''], ['farmId', '→ farms', 'fk']] },
    { c: 1, y: 468, t: 'assignments', f: [['_id', 'PK', 'pk'], ['animalId', '→ animals', 'fk'], ['deviceId', '→ devices', 'fk'], ['startDate', ''], ['endDate', 'null = aktif']] },
    { c: 2, y: 468, t: 'telemetries', tag: 'Time Series', f: [['deviceId', 'metaField → devices', 'fk'], ['timestamp', 'timeField'], ['metrics', 'sıcaklık, nabız…'], ['deviceInfo', 'pil, sinyal…']] },
    { c: 0, y: 664, t: 'animaltypes', tag: 'seed', f: [['code', 'string kod'], ['breeds[]', 'gömülü']] },
  ],
  [
    { p: [[220, 90], [260, 90]] },
    { p: [[500, 90], [460, 90]] },
    { p: [[120, 40], [120, 18], [600, 18], [600, 40]] },
    { p: [[120, 236], [120, 188]] },
    { p: [[220, 262], [360, 262], [360, 152]] },
    { p: [[500, 330], [220, 330]] },
    { p: [[600, 236], [600, 188]] },
    { p: [[120, 468], [120, 348]] },
    { p: [[120, 616], [120, 664]], dash: true },
    { p: [[260, 530], [220, 530]] },
    { p: [[360, 468], [360, 390], [500, 390]] },
    { p: [[600, 468], [600, 420]] },
    { p: [[740, 330], [700, 330]] },
  ],
);

// ── 2) OTA ve cihaz konfigürasyonu ───────────────────────────────────────────
const ota = svg(
  'erd-ota',
  'OTA ve konfigürasyon koleksiyonları: cihaz, konfigürasyon profili, firmware sürümü, rollout ve güncelleme kaydı',
  490,
  [
    { c: 0, y: 40, t: 'configprofiles', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['profileName', ''], ['protocol', 'http|mqtt|lora…'], ['intervalSec', ''], ['updatePolicy', 'kanal + politika']] },
    { c: 1, y: 40, t: 'devices', tag: 'çekirdek', ref: true, f: [['_id', 'PK', 'pk'], ['hardwareType', ''], ['bootloaderVersion', ''], ['configProfileId', '→ configprofiles', 'fk'], ['currentFirmwareId', '→ firmware', 'fk']] },
    { c: 2, y: 40, t: 'firmwareversions', tag: 'soft delete', f: [['_id', 'PK', 'pk'], ['version', '{version,hw} unique'], ['supportedHardware[]', ''], ['minimumBootloader', ''], ['channel', 'stable|beta…'], ['checksum · storageKey', '']] },
    { c: 1, y: 300, t: 'firmwareupdaterecords', f: [['deviceId', '→ devices', 'fk'], ['firmwareId', '→ firmwareversions', 'fk'], ['rolloutId', '→ rollouts', 'fk'], ['fromFirmwareId', 'geri dönüş hedefi', 'fk'], ['isRollback', 'geri dönüş kaydı'], ['status', 'pending…success'], ['downloadCount · attempt', '']] },
    { c: 3, y: 300, t: 'firmwarerollouts', f: [['firmwareId', '→ firmwareversions', 'fk'], ['rollbackFirmwareId', '→ firmware', 'fk'], ['targetType', 'devices|partners|hw|profil'], ['targetDeviceIds[]', '→ devices', 'fk'], ['targetPartnerIds[]', '→ partners', 'fk'], ['createdBy', '→ users', 'fk'], ['status', 'halted · rolledBackAt']] },
  ],
  [
    { p: [[260, 110], [220, 110]] },
    { p: [[460, 130], [500, 130]] },
    { p: [[360, 300], [360, 170]] },
    { p: [[460, 330], [600, 330], [600, 196]] },
    { p: [[460, 400], [740, 400]] },
    { p: [[840, 300], [840, 120], [700, 120]] },
  ],
);

// ── 3) Kimlik, entegrasyon ve yönetim ────────────────────────────────────────
const ops = svg(
  'erd-ops',
  'Kimlik, entegrasyon ve yönetim koleksiyonları: oturum ve sıfırlama tokenları, denetim günlüğü, webhook, gateway, destek talebi ve tekil ayarlar',
  600,
  [
    { c: 0, y: 40, t: 'systemsettings', tag: 'tekil belge', f: [['defaultIntervalSec', ''], ['maintenanceMode', ''], ['maxDevicesPerPartner', ''], ['sessionTimeoutMinutes', '']] },
    { c: 1, y: 40, t: 'refreshtokens', tag: 'TTL', f: [['userId', '→ users', 'fk'], ['tokenHash', 'unique, SHA-256'], ['expiresAt', 'TTL index'], ['revokedAt', 'rotation / reuse']] },
    { c: 2, y: 40, t: 'webhooks', tag: 'soft delete', f: [['name · url', ''], ['events[]', ''], ['isActive', ''], ['partnerId', '→ partners', 'fk']] },
    { c: 3, y: 40, t: 'webhookdeliveries', tag: 'TTL 30 gün', f: [['webhookId', '→ webhooks', 'fk'], ['partnerId', '→ partners', 'fk'], ['status · attempt', ''], ['nextAttemptAt', 'retry işi']] },
    { c: 0, y: 236, t: 'passwordresettokens', tag: 'TTL', f: [['userId', '→ users', 'fk'], ['tokenHash', 'unique, SHA-256'], ['expiresAt', 'TTL index'], ['usedAt', 'tek kullanım']] },
    { c: 1, y: 236, t: 'users', tag: 'çekirdek', ref: true, f: [['_id', 'PK', 'pk'], ['email', 'partial unique'], ['accountType · role', ''], ['partnerId', '→ partners', 'fk'], ['passwordChangedAt', '']] },
    { c: 2, y: 236, t: 'partners', tag: 'çekirdek', ref: true, f: [['_id', 'PK', 'pk'], ['apiKey', 'SHA-256 özeti'], ['webhookSecret', 'imza'], ['status', 'askıda → oturum kapanır']] },
    { c: 3, y: 236, t: 'gateways', tag: 'soft delete', f: [['gatewayCode', 'partial unique'], ['status · lastSeenAt', ''], ['connectedDeviceCount', ''], ['partnerId', '→ partners', 'fk']] },
    { c: 0, y: 450, t: 'smtpsettings', tag: 'tekil belge', f: [['host · port · secure', ''], ['user', ''], ['password', 'AES-256-GCM'], ['fromAddress · fromName', '']] },
    { c: 1, y: 450, t: 'auditlogs', tag: 'append-only', f: [['action', ''], ['adminUserId', '→ users', 'fk'], ['targetEntity · targetId', ''], ['details · ipAddress', '']] },
    { c: 2, y: 450, t: 'tickets', f: [['partnerId', '→ partners', 'fk'], ['createdBy', '→ users', 'fk'], ['deviceId', '→ devices (ops.)', 'fk'], ['subject · message', ''], ['status · priority', '']] },
  ],
  [
    { p: [[360, 152], [360, 236]] },
    { p: [[220, 290], [260, 290]] },
    { p: [[460, 300], [500, 300]] },
    { p: [[600, 152], [600, 236]] },
    { p: [[740, 100], [700, 100]] },
    { p: [[740, 300], [700, 300]] },
    { p: [[360, 450], [360, 364]] },
    { p: [[600, 450], [600, 346]] },
    { p: [[500, 500], [480, 500], [480, 340], [460, 340]] },
  ],
);

let html = readFileSync(DOC, 'utf8');
for (const [name, body] of [['core', core], ['ota', ota], ['ops', ops]]) {
  const re = new RegExp(`(<!-- ERD:${name} -->)[\\s\\S]*?(<!-- /ERD -->)`);
  if (!re.test(html)) throw new Error(`ERD:${name} işaretçisi yok`);
  html = html.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
}
writeFileSync(DOC, html);
console.log('ERD yazıldı');
