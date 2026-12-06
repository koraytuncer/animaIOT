# Güvenlik politikası

## Açık bildirme

Bir güvenlik açığı bulduysanız lütfen **herkese açık issue açmayın**. GitHub'ın özel bildirim kanalını kullanın:
depo sayfasında **Security → Report a vulnerability**. Bildirim yalnızca proje sahibine görünür.

Bildirime şunları ekleyin:

- Etkilenen bileşen (API, web, admin, mobil, simülatör) ve mümkünse dosya/endpoint
- Açığı yeniden üretme adımları ya da kavram kanıtı
- Olası etkisi (veri sızıntısı, yetki yükseltme, hizmet kesintisi…)

Bildirimi aldığımızı birkaç gün içinde doğrularız; düzeltme yayımlanana kadar ayrıntıları paylaşmamanızı rica ederiz.
Düzeltmeden sonra isterseniz katkınızı sürüm notunda anarız.

## Kapsam

Desteklenen sürüm `main` dalıdır. Kendi sunucunuzda çalıştırırken production ayarları için
[apps/api/README.md](apps/api/README.md) ve [docs/teknik-dokumantasyon.html](docs/teknik-dokumantasyon.html)
(Deploy bölümü) dosyalarına bakın: `NODE_ENV=production`, güçlü `JWT_SECRET` ve `SECRETS_ENCRYPTION_KEY`, doğru
`CORS_ORIGINS`. Örnek `.env` değerleri ve demo hesap parolaları (`admin123` vb.) yalnızca yerel geliştirme içindir;
API production'da örnek sırlarla açılmaz ve demo seed'leri veri yazmaz.
