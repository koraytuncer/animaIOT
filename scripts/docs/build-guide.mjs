/* eslint-disable no-console */
// `node scripts/docs/build-guide.mjs` → docs/kullanim-kilavuzu.html (TR) + docs/user-guide.html (EN).
// Önce görseller: `node scripts/docs/guide-shots.mjs` (bkz. scripts/docs/README.md).
//
//   GUIDE_OUT=<klasör> node scripts/docs/build-guide.mjs [--embed-tanitim] [--embed]
//
// Metinler: guide-content.mjs (TR) ve guide-content.en.mjs (EN) — aynı yapı, aynı görsel adları.
// Bölüm id'leri iki dilde de TR içerikten türetilir; dil değiştirince #bağlantı aynı bölüme gider.
// Varsayılan: görseller docs/images/screens/<ad>.jpg olarak kopyalanır, HTML göreli yolla bağlar
// (git'te ayrı dosya, README ve GitHub Pages aynı görselleri kullanır).
// --embed: görseller HTML'e base64 gömülür — e-postayla gönderilecek tek dosyalık kopya için.
// --embed-tanitim: docs/tanitim.html ve docs/overview.html içindeki <!-- SHOT:<ad> --> yer tutucularına da aynı
// görselleri koyar (daha önce konmuş görseller yeniden üretimde güncellenir).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import * as TR_CONTENT from './guide-content.mjs';

const OUT = process.env.GUIDE_OUT ?? './.guide';
const IMG = `${OUT}/shots`;
const EMBED = process.argv.includes('--embed');
const SCREENS_DIR = 'images/screens';
const REPO_URL = 'https://github.com/koraytuncer/animaIOT';
const docsPath = (name) => fileURLToPath(new URL(`../../docs/${name}`, import.meta.url));
if (!EMBED) mkdirSync(docsPath(SCREENS_DIR), { recursive: true });

const enPath = fileURLToPath(new URL('./guide-content.en.mjs', import.meta.url));
const EN_CONTENT = existsSync(enPath) ? await import('./guide-content.en.mjs') : null;

// Dile göre şablon metinleri ve dosya adları
const LANGS = {
  tr: {
    file: 'kullanim-kilavuzu.html',
    title: 'AnimaIOT — Kullanım kılavuzu',
    brand: 'Kılavuz',
    search: 'Menü ara…',
    intro: 'Giriş',
    panels: 'Paneller',
    conventions: 'Ekranlarda ortak kurallar',
    quickstart: 'Hızlı başlangıç: ilk hayvanı izlemeye almak',
    part: 'Bölüm',
    parts: ['Çiftçi paneli', 'Partner paneli', 'Yönetim paneli', 'Sık yapılan işler'],
    actions: 'Neler yapılır',
    tip: 'İpucu:',
    meta: (d) =>
      `Ekran görüntüleri demo verisiyle ${d} tarihinde alınmıştır; görseldeki kişi, firma ve cihaz adları örnektir. Görsele tıklayınca büyür.`,
    other: `Diğer dokümanlar: <a href="tanitim.html">Ürün tanıtımı</a> · <a href="teknik-dokumantasyon.html">Teknik dokümantasyon</a> (kurulum, mimari) · <a href="${REPO_URL}">Kaynak kod (GitHub)</a>`,
  },
  en: {
    file: 'user-guide.html',
    title: 'AnimaIOT — User guide',
    brand: 'Guide',
    search: 'Search the menu…',
    intro: 'Introduction',
    panels: 'Panels',
    conventions: 'Conventions used on every screen',
    quickstart: 'Quick start: monitoring your first animal',
    part: 'Part',
    parts: ['Farmer panel', 'Partner panel', 'Admin panel', 'Common tasks'],
    actions: 'What you can do',
    tip: 'Tip:',
    meta: (d) =>
      `Screenshots were taken on ${d} with demo data and show the Turkish interface; the farmer and partner panels are also available in English (the admin panel is Turkish only). Names of people, companies and devices are examples. Click an image to enlarge it.`,
    other: `Other documents: <a href="overview.html">Product overview</a> · <a href="technical-docs.html">Technical documentation</a> (setup, architecture) · <a href="${REPO_URL}">Source code (GitHub)</a>`,
  },
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[^a-z0-9çğıöşü]+/g, '-')
    .replace(/^-|-$/g, '');

const missing = new Set();
// Kılavuz altındaki tarih için en yeni görselin çekim zamanı (betiğin çalıştığı gün değil)
let shotDate = 0;
const imageSrc = (name) => {
  const file = `${IMG}/${name}.jpg`;
  if (!existsSync(file)) {
    missing.add(name);
    return null;
  }
  shotDate = Math.max(shotDate, statSync(file).mtimeMs);
  if (EMBED) return `data:image/jpeg;base64,${readFileSync(file).toString('base64')}`;
  copyFileSync(file, docsPath(`${SCREENS_DIR}/${name}.jpg`));
  return `${SCREENS_DIR}/${name}.jpg`;
};
const image = (name, alt) => {
  const src = imageSrc(name);
  return src
    ? `<figure><img loading="lazy" src="${src}" alt="${esc(alt)}" /><figcaption>${esc(alt)}</figcaption></figure>`
    : '';
};

/** Bir dilin kılavuzunu üretir; `ids` TR içeriğidir (id'ler her dilde aynı kalsın diye). */
function render(lang, c, ids) {
  const L = LANGS[lang];
  const toc = [];
  const heading = (id, title, level) => {
    toc.push({ id, title, level });
    return `<h${level} id="${id}">${esc(title)}</h${level}>`;
  };

  const menuItems = (groups, idGroups, prefix) =>
    groups
      .map(([group, items], gi) => {
        const gid = `${prefix}-${slug(idGroups[gi][0])}`;
        return (
          heading(gid, group, 2) +
          items
            .map(([img, title, what, actions, tip], ii) => {
              const id = `${gid}-${slug(idGroups[gi][1][ii][1])}`;
              return `<article class="item">${heading(id, title, 3)}<p>${esc(what)}</p>
              ${actions?.length ? `<p class="label">${esc(L.actions)}</p><ul>${actions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
              ${tip ? `<p class="tip"><b>${esc(L.tip)}</b> ${esc(tip)}</p>` : ''}
              ${image(img, title)}</article>`;
            })
            .join('')
        );
      })
      .join('');

  const part = (id, n) => {
    const title = L.parts[n - 1];
    toc.push({ id, title: `${L.part} ${n} · ${title}`, level: 1 });
    return `<div class="part" id="${id}"><span>${esc(L.part)} ${n}</span>${esc(title)}</div>`;
  };

  let body = `<section class="hero"><h1>${esc(c.INTRO.title)}</h1><p>${esc(c.INTRO.lead)}</p></section>`;
  toc.push({ id: 'giris', title: L.intro, level: 1 });
  body += `<div id="giris"></div>`;
  body +=
    heading('paneller', L.panels, 2) +
    `<div class="panels">${c.INTRO.panels.map(([t, d]) => `<div class="panel"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>`;
  body +=
    heading('genel-kurallar', L.conventions, 2) +
    `<ul>${c.INTRO.conventions.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  body +=
    heading('hizli-baslangic', L.quickstart, 2) +
    `<ol class="steps">${c.QUICKSTART.map(([t, d]) => `<li><b>${esc(t)}</b><br />${esc(d)}</li>`).join('')}</ol>`;
  body += part('ciftci', 1) + menuItems(c.FARMER, ids.FARMER, 'ciftci');
  body += part('partner', 2) + menuItems(c.PARTNER, ids.PARTNER, 'partner');
  body += part('admin', 3) + menuItems(c.ADMIN, ids.ADMIN, 'admin');
  body += part('akislar', 4);
  body += c.FLOWS.map(
    ([title, steps], i) =>
      `<article class="item">${heading(`akis-${slug(ids.FLOWS[i][0])}`, title, 3)}<ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></article>`,
  ).join('');

  const nav = toc.map((t) => `<a class="l${t.level}" href="#${t.id}">${esc(t.title)}</a>`).join('');
  // Tek dosyalık (--embed) kopyada dil geçişi yok: assets/ yanında olmayabilir
  const alternates = EMBED
    ? ''
    : `<link rel="alternate" hreflang="tr" href="${LANGS.tr.file}" /><link rel="alternate" hreflang="en" href="${LANGS.en.file}" />
<script src="assets/lang-switch.js" defer></script>`;

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(L.title)}</title>
${alternates}
<style>
:root {
  --brand: oklch(0.488 0.243 264.376); --brand-ink: oklch(0.38 0.2 264); --brand-soft: oklch(0.97 0.02 264);
  --ink: oklch(0.28 0.02 260); --ink-2: oklch(0.4 0.02 260); --muted: oklch(0.55 0.02 260);
  --line: oklch(0.92 0.005 260); --bg: oklch(0.985 0.003 250); --card: oklch(1 0 0);
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}
* { box-sizing: border-box; } body { margin: 0; color: var(--ink); background: var(--bg); line-height: 1.6; }
.layout { display: grid; grid-template-columns: 290px 1fr; }
nav { position: sticky; top: 0; height: 100vh; overflow-y: auto; padding: 18px 14px; background: var(--card); border-right: 1px solid var(--line); font-size: 13.5px; }
nav .brand { font-weight: 700; font-size: 16px; margin: 0 6px 14px; } nav .brand b { color: var(--brand); }
nav input { width: 100%; padding: 7px 10px; border: 1px solid var(--line); border-radius: 8px; margin-bottom: 10px; font: inherit; }
nav a { display: block; color: var(--ink); text-decoration: none; padding: 3px 8px; border-radius: 6px; }
nav a:hover { background: var(--bg); } nav a.active { background: var(--brand-soft); color: var(--brand-ink); font-weight: 600; }
nav a.l1 { margin-top: 12px; font-weight: 700; } nav a.l2 { margin-top: 6px; font-weight: 600; color: var(--ink-2); } nav a.l3 { padding-left: 20px; color: var(--muted); }
main { max-width: 1060px; padding: 28px 40px 80px; }
.hero h1 { font-size: 30px; margin: 0 0 8px; } .hero p { font-size: 16px; color: var(--ink-2); }
h2 { font-size: 22px; margin: 36px 0 10px; padding-top: 8px; } h3 { font-size: 18px; margin: 0 0 6px; }
.part { margin: 48px 0 6px; font-size: 26px; font-weight: 700; border-bottom: 3px solid var(--brand); padding-bottom: 6px; }
.part span { display: block; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--brand); }
.panels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.panel { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 14px; } .panel p { margin: 6px 0 0; color: var(--ink-2); font-size: 14px; }
.item { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 18px 20px; margin: 14px 0; }
.label { margin: 10px 0 2px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
ul, ol { margin: 4px 0 8px; padding-left: 22px; } .steps li { margin: 8px 0; }
.tip { background: var(--brand-soft); border-left: 3px solid var(--brand); padding: 8px 12px; border-radius: 6px; font-size: 14px; }
figure { margin: 14px 0 0; } figure img { width: 100%; border: 1px solid var(--line); border-radius: 8px; cursor: zoom-in; display: block; }
figcaption { font-size: 12px; color: var(--muted); margin-top: 4px; }
.lightbox { position: fixed; inset: 0; background: oklch(0.2 0.02 260 / 0.85); display: none; align-items: center; justify-content: center; z-index: 30; cursor: zoom-out; }
.lightbox.open { display: flex; } .lightbox img { max-width: 96vw; max-height: 94vh; border-radius: 8px; }
.meta { color: var(--muted); font-size: 12.5px; margin-top: 40px; } .meta + .meta { margin-top: 4px; } .meta a { color: var(--brand-ink); }
@media (max-width: 900px) { .layout { grid-template-columns: 1fr; } nav { position: static; height: auto; } .panels { grid-template-columns: 1fr; } main { padding: 18px; } }
@media print { nav, .lightbox { display: none !important; } .layout { grid-template-columns: 1fr; } .item { break-inside: avoid; } }
</style></head><body><div class="layout">
<nav><div class="brand"><b>AnimaIOT</b> · ${esc(L.brand)}</div><input id="filter" type="search" placeholder="${esc(L.search)}" />${nav}</nav>
<main>${body}<p class="meta">${esc(L.meta(new Date(shotDate || Date.now()).toISOString().slice(0, 10)))}</p>
<p class="meta">${L.other}</p></main></div>
<div class="lightbox" id="lightbox"><img alt="" /></div>
<script>
const lb = document.getElementById('lightbox')
document.querySelectorAll('figure img').forEach((img) => img.addEventListener('click', () => { lb.querySelector('img').src = img.src; lb.classList.add('open') }))
lb.addEventListener('click', () => lb.classList.remove('open'))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open') })
document.getElementById('filter').addEventListener('input', (e) => {
  const q = e.target.value.toLocaleLowerCase('${lang}')
  document.querySelectorAll('nav a').forEach((a) => { a.style.display = !q || a.textContent.toLocaleLowerCase('${lang}').includes(q) ? '' : 'none' })
})
const links = [...document.querySelectorAll('nav a')]
const observer = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.hash === '#' + en.target.id)) }), { rootMargin: '0px 0px -75% 0px' })
document.querySelectorAll('h2[id], h3[id], .part[id]').forEach((h) => observer.observe(h))
</script></body></html>`;
}

/** EN içeriğin TR ile aynı yapıda olduğunu doğrular (id eşlemesi buna dayanır). */
function assertSameShape(en, tr) {
  for (const key of ['FARMER', 'PARTNER', 'ADMIN']) {
    if (en[key].length !== tr[key].length) throw new Error(`${key}: grup sayısı farklı`);
    en[key].forEach(([, items], gi) => {
      const trItems = tr[key][gi][1];
      if (items.length !== trItems.length) throw new Error(`${key}[${gi}]: madde sayısı farklı`);
      items.forEach(([img], ii) => {
        if (img !== trItems[ii][0]) throw new Error(`${key}[${gi}][${ii}]: görsel adı farklı (${img})`);
      });
    });
  }
  if (en.FLOWS.length !== tr.FLOWS.length) throw new Error('FLOWS: akış sayısı farklı');
}

const outputs = [['tr', TR_CONTENT]];
if (EN_CONTENT) {
  assertSameShape(EN_CONTENT, TR_CONTENT);
  outputs.push(['en', EN_CONTENT]);
} else {
  console.warn('guide-content.en.mjs yok — yalnızca TR kılavuz üretildi');
}
for (const [lang, content] of outputs) {
  const html = render(lang, content, TR_CONTENT);
  writeFileSync(docsPath(LANGS[lang].file), html);
  console.log(
    `docs/${LANGS[lang].file} yazıldı (${Math.round(html.length / 1024)} KB, ${EMBED ? 'görseller gömülü' : `görseller docs/${SCREENS_DIR}/`})`,
  );
}
if (missing.size) console.log(`eksik görsel: ${[...missing].join(', ')}`);

// ── Tanıtım belgelerine görsel gömme ─────────────────────────────────────────
const TANITIM = [
  [
    'tanitim.html',
    {
      'web-dashboard': 'Çiftçi paneli ana sayfa ekranı',
      'web-animal-detail': 'Hayvan detayı: canlı ölçüm kartları ve sağlık grafiği',
      'admin-devices': 'Yönetim paneli cihaz listesi',
      'mobile-home': 'Mobil uygulama ana ekranı',
    },
  ],
  [
    'overview.html',
    {
      'web-dashboard': 'Farmer panel dashboard',
      'web-animal-detail': 'Animal detail: live reading cards and health chart',
      'admin-devices': 'Admin panel device list',
      'mobile-home': 'Mobile app home screen',
    },
  ],
];
if (process.argv.includes('--embed-tanitim')) {
  for (const [name, alts] of TANITIM) {
    const file = docsPath(name);
    if (!existsSync(file)) continue;
    let doc = readFileSync(file, 'utf8');
    let count = 0;
    // Hem ilk kez (yalnız yorum) hem yeniden üretim (yorum + önceki görsel) durumunu karşılar.
    doc = doc.replace(
      /<!-- SHOT:([\w-]+) -->(\s*<div class="shot">[\s\S]*?<\/div>)?/g,
      (whole, shot) => {
        const src = imageSrc(shot);
        if (!src) return whole;
        count += 1;
        return `<!-- SHOT:${shot} -->\n            <div class="shot"><img src="${src}" alt="${esc(alts[shot] ?? shot)}" /></div>`;
      },
    );
    writeFileSync(file, doc);
    console.log(`docs/${name}: ${count} görsel`);
  }
}
