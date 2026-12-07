# Katkı rehberi

AnimaIOT'a katkı verdiğiniz için teşekkürler. Hata bildirimi, öneri ve pull request'ler GitHub üzerinden kabul edilir.

## Başlamadan önce

- Büyük bir değişiklik (yeni modül, şema değişikliği, yeni bağımlılık) düşünüyorsanız önce bir issue açıp yaklaşımı
  konuşalım; boşa emek gitmesin.
- Güvenlik açıklarını issue olarak **açmayın** — [SECURITY.md](SECURITY.md)'deki kanalı kullanın.

## Geliştirme ortamı

Kurulum kök [README.tr.md](README.tr.md#hızlı-başlangıç) ([English](README.md#quick-start)) ve her uygulamanın kendi
`apps/*/README.md` dosyasında. Kısaca:

```bash
docker compose up -d        # MongoDB (replica set) + Mosquitto
npm install                 # kökte; @repo/types otomatik derlenir
# apps/{api,web,admin,simulator}/.env.example → .env
npm run migrate             # şema + demo hesaplar
npm run api                 # / npm run web / npm run admin / npm run mobile
npm run sim:serve           # cihaz simülatörü (gerçek donanım gerekmez)
```

Mimari, klasör ve isimlendirme kuralları: [docs/teknik-dokumantasyon.html](docs/teknik-dokumantasyon.html) ve
[docs/](docs/README.md).

## Kurallar

- **Dil:** kod ve değişken adları İngilizce, yorumlar Türkçe.
- **Kullanıcıya görünen metin** her zaman i18n üzerinden gelir (web ve mobil: tr, en, az, es, ru, de; API ayrıca
  mesaj anahtarları). Yeni bir metin eklediğinizde tüm dillerin dosyalarına ekleyin.
- **Paylaşılan kod** web, admin ve mobil arasında kopyalanmaz; `packages/` altındaki ilgili pakete eklenir.
- **UI:** shadcn/ui + Tailwind token'ları; sabit renk (hex, `text-green-500` vb.) kullanmayın.
- **Dokümantasyon:** yeni endpoint, modül, şema alanı ya da panel sayfası eklediğinizde ilgili `docs/` dosyasını aynı
  PR'da güncelleyin.
- Uygulanmış bir migration dosyasını değiştirmeyin; düzeltme yeni bir migration ile yapılır.

## Pull request'ten önce

```bash
npm run typecheck
npm run lint
npm run test
npm run test:e2e            # API'ye dokunduysanız
```

CI aynı komutları çalıştırır. PR açıklamasında neyi neden değiştirdiğinizi ve nasıl denediğinizi yazın.

## Lisans

Bu depoya gönderdiğiniz katkılar, projenin geri kalanı gibi [GNU AGPL-3.0](LICENSE) ile lisanslanır. Pull request
açarak katkınızı bu lisansla sunma hakkına sahip olduğunuzu kabul etmiş olursunuz.
