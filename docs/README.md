# AnimaIOT Dokümantasyonu

> Kanonik proje dokümantasyonu burada (`docs/`) yaşar.
> `.claude/` altındaki dosyalar Claude Code'a özel bağlam/plan çıktılarıdır, insan dokümantasyonu değildir.

## İçindekiler

| Doküman | İçerik |
|---------|--------|
| [architecture.md](architecture.md) | Sistemin uçtan uca işleyişi: sahiplik hiyerarşileri, veri akışı, auth, i18n, OTA, webhook |
| [database-schema.md](database-schema.md) | MongoDB koleksiyon şemaları, index'ler, soft delete, Time Series |
| [packages.md](packages.md) | Paylaşımlı paketler: API sözleşmesi, HTTP/oturum çekirdeği, UI iskeleti, araç yapılandırması |
| [api/](api/README.md) | REST API referansı — genel kurallar + modül modül endpoint dokümanları |
| [panels/web.md](panels/web.md) | Web paneli (bireysel çiftçi + partner alanı) |
| [panels/admin.md](panels/admin.md) | Admin paneli (sistem yönetimi) |
| [panels/mobile.md](panels/mobile.md) | Mobil uygulama (Expo / React Native) |
| [panels/simulator.md](panels/simulator.md) | Cihaz simülatörü (sanal IoT filosu) |

## HTML dokümanlar (GitHub Pages)

`docs/` klasörü GitHub Pages ile yayınlanır: **https://koraytuncer.github.io/animaIOT/** — giriş sayfası
[index.html](index.html). Dosyalar tarayıcıda yerelden de açılır.

Her doküman Türkçe ve İngilizce iki dosyadır. Sayfalar birbirini `<link rel="alternate" hreflang>` ile tanır;
[assets/lang-switch.js](assets/lang-switch.js) sağ üstte TR/EN geçişini kurar. Giriş sayfası tek dosyada iki dillidir
(`?lang=tr|en`, son seçim hatırlanır). Bölüm `id` değerleri iki dilde aynıdır; bir dilde içerik değişince diğer dil
de aynı PR'da güncellenir.

| Türkçe | English | Kimin için |
|--------|---------|-----------|
| [kullanim-kilavuzu.html](kullanim-kilavuzu.html) | [user-guide.html](user-guide.html) | Son kullanıcılar — çiftçi, partner ve yönetim paneli, ekran görüntüleriyle menü menü (`scripts/docs/build-guide.mjs` üretir) |
| [tanitim.html](tanitim.html) | [overview.html](overview.html) | Ürünü tanımak isteyenler — ne yaptığı, kimler için olduğu, açık kaynak lisansı |
| [teknik-dokumantasyon.html](teknik-dokumantasyon.html) | [technical-docs.html](technical-docs.html) | Katkı verecek ya da kendi sunucusunda çalıştıracak geliştiriciler — mimari, kurulum, bilinen eksikler |

Ekran görüntüleri `images/screens/<ad>.jpg` altındadır; kılavuz, tanıtım, Pages giriş sayfası ve kök README aynı
dosyaları kullanır. `scripts/docs/` betikleriyle yeniden üretilir ([scripts/docs/README.md](../scripts/docs/README.md));
e-postayla gönderilecek tek dosyalık (görselleri gömülü) kopya için `build-guide.mjs --embed`. `.nojekyll`,
Pages'in dosyaları Jekyll'dan geçirmeden olduğu gibi sunmasını sağlar.

## Hızlı bakış

```
apps/
  api/        NestJS backend — tek API, tüm istemciler bunu tüketir (/api prefix)
  web/        React 19 + Vite — bireysel çiftçi UI + /partner/* kurumsal alan
  admin/      React 19 + Vite — yönetim paneli (/api/admin/*)
  mobile/     Expo / React Native — çiftçi mobil uygulaması
  simulator/  Sanal cihaz filosu — gerçek cihaz sözleşmesini (device-gateway + ota + MQTT) konuşur
packages/
  types/      @repo/types — API sözleşmesi (enum, sabit, istek/yanıt tipleri)
  http/       @repo/http — HTTP istemcisi, oturum store'u, auth API'si (web + admin + mobil)
  ui/         @repo/ui — UI bileşenleri, uygulama iskeleti, tema token'ları
  config/     @repo/config — ortak tsconfig + ESLint
```

## Doküman güncelleme kuralı

- Yeni endpoint / modül eklendiğinde ilgili `docs/api/<modül>.md` güncellenir.
- Şema değişikliğinde `database-schema.md` güncellenir.
- Panel'e yeni sayfa/akış eklendiğinde ilgili `docs/panels/*.md` güncellenir.
