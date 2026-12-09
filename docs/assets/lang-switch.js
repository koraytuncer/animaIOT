// Doküman sayfalarında TR/EN geçişi. Sayfa, karşılığını <link rel="alternate" hreflang="tr|en" href="..."> ile
// bildirir; bu betik sağ üstte "Dokümanlar · TR · EN" kutusunu kurar ve seçimi giriş sayfasıyla aynı anahtarda
// (localStorage: animaiot-lang) saklar. Kullanım: <script src="assets/lang-switch.js" defer></script>
(function () {
  var KEY = 'animaiot-lang';
  var LANGS = ['tr', 'en'];
  var HOME = { tr: 'Dokümanlar', en: 'Docs' };
  var current = (document.documentElement.lang || 'tr').slice(0, 2);
  var alternates = {};
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (l) {
    alternates[l.getAttribute('hreflang')] = l.getAttribute('href');
  });
  if (!alternates.tr || !alternates.en) return;

  var style = document.createElement('style');
  style.textContent =
    '.lang-switch{position:fixed;top:12px;right:14px;z-index:20;display:flex;align-items:center;gap:2px;' +
    'padding:3px;border-radius:999px;background:oklch(1 0 0 / .94);border:1px solid oklch(0.9 0.006 260);' +
    'box-shadow:0 2px 10px oklch(0.2 0.02 260 / .12);font:600 12.5px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.lang-switch a{color:oklch(0.38 0.02 260);text-decoration:none;padding:6px 10px;border-radius:999px}' +
    '.lang-switch a:hover{background:oklch(0.97 0.02 264)}' +
    '.lang-switch a[aria-current="true"]{background:oklch(0.488 0.243 264.376);color:#fff}' +
    '.lang-switch .sep{width:1px;height:16px;background:oklch(0.9 0.006 260);margin:0 3px}' +
    '@media print{.lang-switch{display:none}}';
  document.head.appendChild(style);

  // <nav> değil: sayfaların genel `nav { height: 100vh … }` kuralları kutuya bulaşmasın
  var box = document.createElement('div');
  box.className = 'lang-switch';
  box.setAttribute('role', 'navigation');
  box.setAttribute('aria-label', 'Language');

  var home = document.createElement('a');
  home.href = 'index.html?lang=' + current;
  home.textContent = '← ' + (HOME[current] || HOME.en);
  box.appendChild(home);
  var sep = document.createElement('span');
  sep.className = 'sep';
  box.appendChild(sep);

  LANGS.forEach(function (lang) {
    var a = document.createElement('a');
    a.href = alternates[lang] + location.hash;
    a.hreflang = lang;
    a.lang = lang;
    a.textContent = lang.toUpperCase();
    if (lang === current) a.setAttribute('aria-current', 'true');
    a.addEventListener('click', function () {
      // Sayfa içinde gezinince hash değişir; geçişte o anki bölüme gidilsin
      a.href = alternates[lang] + location.hash;
      try { localStorage.setItem(KEY, lang); } catch (e) {}
    });
    box.appendChild(a);
  });
  document.body.appendChild(box);
})();
