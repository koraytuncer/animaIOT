/* eslint-disable no-console */
// `node scripts/docs/build-guide.mjs` → docs/kullanim-kilavuzu.html.
// Önce görseller: `node scripts/docs/guide-shots.mjs` (bkz. scripts/docs/README.md).
//
//   GUIDE_OUT=<klasör> node scripts/docs/build-guide.mjs [--embed-tanitim] [--embed]
//
// Varsayılan: görseller docs/images/screens/<ad>.jpg olarak kopyalanır, HTML göreli yolla bağlar
// (git'te ayrı dosya, README ve GitHub Pages aynı görselleri kullanır).
// --embed: görseller HTML'e base64 gömülür — e-postayla gönderilecek tek dosyalık kopya için.
// --embed-tanitim: docs/tanitim.html içindeki <!-- SHOT:<ad> --> yer tutucularına da aynı görselleri koyar
// (daha önce konmuş görseller yeniden üretimde güncellenir).
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { ADMIN, FARMER, FLOWS, INTRO, PARTNER, QUICKSTART } from './guide-content.mjs';

const OUT = process.env.GUIDE_OUT ?? './.guide';
const IMG = `${OUT}/shots`;
const EMBED = process.argv.includes('--embed');
const SCREENS_DIR = 'images/screens';
const REPO_URL = 'https://github.com/koraytuncer/animaIOT';
const docsPath = (name) => fileURLToPath(new URL(`../../docs/${name}`, import.meta.url));
if (!EMBED) mkdirSync(docsPath(SCREENS_DIR), { recursive: true });

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = (s) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/[^a-z0-9çğıöşü]+/g, '-')
    .replace(/^-|-$/g, '');

const missing = [];
// Kılavuz altındaki tarih için en yeni görselin çekim zamanı (betiğin çalıştığı gün değil)
let shotDate = 0;
const imageSrc = (name) => {
  const file = `${IMG}/${name}.jpg`;
  if (!existsSync(file)) {
    missing.push(name);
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

// ── İçindekiler + gövde ──────────────────────────────────────────────────────
const toc = [];
const heading = (id, title, level) => {
  toc.push({ id, title, level });
  return `<h${level} id="${id}">${esc(title)}</h${level}>`;
};

function menuItems(groups, prefix) {
  return groups
    .map(([group, items]) => {
      const gid = `${prefix}-${slug(group)}`;
      return (
        heading(gid, group, 2) +
        items
          .map(([img, title, what, actions, tip]) => {
            const id = `${gid}-${slug(title)}`;
            return `<article class="item">${heading(id, title, 3)}<p>${esc(what)}</p>
              ${actions?.length ? `<p class="label">Neler yapılır</p><ul>${actions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
              ${tip ? `<p class="tip"><b>İpucu:</b> ${esc(tip)}</p>` : ''}
              ${image(img, title)}</article>`;
          })
          .join('')
      );
    })
    .join('');
}

const part = (id, n, title) => {
  toc.push({ id, title: `Bölüm ${n} · ${title}`, level: 1 });
  return `<div class="part" id="${id}"><span>Bölüm ${n}</span>${esc(title)}</div>`;
};

let body = `<section class="hero"><h1>${esc(INTRO.title)}</h1><p>${esc(INTRO.lead)}</p></section>`;
toc.push({ id: 'giris', title: 'Giriş', level: 1 });
body += `<div id="giris"></div>`;
body +=
  heading('paneller', 'Paneller', 2) +
  `<div class="panels">${INTRO.panels.map(([t, d]) => `<div class="panel"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>`;
body +=
  heading('genel-kurallar', 'Ekranlarda ortak kurallar', 2) +
  `<ul>${INTRO.conventions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
body +=
  heading('hizli-baslangic', 'Hızlı başlangıç: ilk hayvanı izlemeye almak', 2) +
  `<ol class="steps">${QUICKSTART.map(([t, d]) => `<li><b>${esc(t)}</b><br />${esc(d)}</li>`).join('')}</ol>`;
body += part('ciftci', 1, 'Çiftçi paneli') + menuItems(FARMER, 'ciftci');
body += part('partner', 2, 'Partner paneli') + menuItems(PARTNER, 'partner');
body += part('admin', 3, 'Yönetim paneli') + menuItems(ADMIN, 'admin');
body += part('akislar', 4, 'Sık yapılan işler');
body += FLOWS.map(
  ([title, steps]) =>
    `<article class="item">${heading(`akis-${slug(title)}`, title, 3)}<ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></article>`,
).join('');

const nav = toc.map((t) => `<a class="l${t.level}" href="#${t.id}">${esc(t.title)}</a>`).join('');

const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>AnimaIOT — Kullanım kılavuzu</title>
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
.lightbox { position: fixed; inset: 0; background: oklch(0.2 0.02 260 / 0.85); display: none; align-items: center; justify-content: center; z-index: 9; cursor: zoom-out; }
.lightbox.open { display: flex; } .lightbox img { max-width: 96vw; max-height: 94vh; border-radius: 8px; }
.meta { color: var(--muted); font-size: 12.5px; margin-top: 40px; } .meta + .meta { margin-top: 4px; } .meta a { color: var(--brand-ink); }
@media (max-width: 900px) { .layout { grid-template-columns: 1fr; } nav { position: static; height: auto; } .panels { grid-template-columns: 1fr; } main { padding: 18px; } }
@media print { nav, .lightbox { display: none !important; } .layout { grid-template-columns: 1fr; } .item { break-inside: avoid; } }
</style></head><body><div class="layout">
<nav><div class="brand"><b>AnimaIOT</b> · Kılavuz</div><input id="filter" type="search" placeholder="Menü ara…" />${nav}</nav>
<main>${body}<p class="meta">Ekran görüntüleri demo verisiyle ${new Date(shotDate || Date.now()).toISOString().slice(0, 10)} tarihinde alınmıştır; görseldeki kişi, firma ve cihaz adları örnektir. Görsele tıklayınca büyür.</p>
<p class="meta">Diğer dokümanlar: <a href="tanitim.html">Ürün tanıtımı</a> · <a href="teknik-dokumantasyon.html">Teknik dokümantasyon</a> (kurulum, mimari) · <a href="${REPO_URL}">Kaynak kod (GitHub)</a></p></main></div>
<div class="lightbox" id="lightbox"><img alt="" /></div>
<script>
const lb = document.getElementById('lightbox')
document.querySelectorAll('figure img').forEach((img) => img.addEventListener('click', () => { lb.querySelector('img').src = img.src; lb.classList.add('open') }))
lb.addEventListener('click', () => lb.classList.remove('open'))
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open') })
document.getElementById('filter').addEventListener('input', (e) => {
  const q = e.target.value.toLocaleLowerCase('tr')
  document.querySelectorAll('nav a').forEach((a) => { a.style.display = !q || a.textContent.toLocaleLowerCase('tr').includes(q) ? '' : 'none' })
})
const links = [...document.querySelectorAll('nav a')]
const observer = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.hash === '#' + en.target.id)) }), { rootMargin: '0px 0px -75% 0px' })
document.querySelectorAll('h2[id], h3[id], .part[id]').forEach((h) => observer.observe(h))
</script></body></html>`;

writeFileSync(docsPath('kullanim-kilavuzu.html'), html);
console.log(
  `docs/kullanim-kilavuzu.html yazıldı (${Math.round(html.length / 1024)} KB, ${EMBED ? 'görseller gömülü' : `görseller docs/${SCREENS_DIR}/`})`,
  missing.length ? `— eksik görsel: ${missing.join(', ')}` : '',
);

// ── Tanıtım belgesine görsel gömme ───────────────────────────────────────────
const TANITIM_ALT = {
  'web-dashboard': 'Çiftçi paneli ana sayfa ekranı',
  'web-animal-detail': 'Hayvan detayı: canlı ölçüm kartları ve sağlık grafiği',
  'admin-devices': 'Yönetim paneli cihaz listesi',
  'mobile-home': 'Mobil uygulama ana ekranı',
};
if (process.argv.includes('--embed-tanitim')) {
  const file = docsPath('tanitim.html');
  let doc = readFileSync(file, 'utf8');
  let count = 0;
  // Hem ilk kez (yalnız yorum) hem yeniden üretim (yorum + önceki görsel) durumunu karşılar.
  doc = doc.replace(
    /<!-- SHOT:([\w-]+) -->(\s*<div class="shot">[\s\S]*?<\/div>)?/g,
    (whole, name) => {
      const src = imageSrc(name);
      if (!src) return whole;
      count += 1;
      return `<!-- SHOT:${name} -->\n            <div class="shot"><img src="${src}" alt="${esc(TANITIM_ALT[name] ?? name)}" /></div>`;
    },
  );
  writeFileSync(file, doc);
  console.log(`docs/tanitim.html: ${count} görsel gömüldü`);
}
