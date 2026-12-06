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

## Tek dosyalık dokümanlar

Tarayıcıda doğrudan açılır, görseller içine gömülüdür (e-postayla gönderilebilir, yazdırılabilir).

| Doküman | Kimin için |
|---------|-----------|
| [kullanim-kilavuzu.html](kullanim-kilavuzu.html) | Son kullanıcılar — çiftçi, partner ve yönetim paneli, ekran görüntüleriyle menü menü |
| [tanitim.html](tanitim.html) | Ürünü tanımak isteyenler — ne yaptığı, kimler için olduğu, açık kaynak lisansı |
| [teknik-dokumantasyon.html](teknik-dokumantasyon.html) | Katkı verecek ya da kendi sunucusunda çalıştıracak geliştiriciler — mimari, kurulum, bilinen eksikler |

Kılavuz ve tanıtım görselleri `scripts/docs/` betikleriyle yeniden üretilir ([scripts/docs/README.md](../scripts/docs/README.md)).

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
