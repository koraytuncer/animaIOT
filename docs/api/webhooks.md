# Webhooks Modülü — `/admin/webhooks`

> Kod: `apps/api/src/modules/webhooks/` · Şemalar: `webhooks`, `webhookdeliveries` ([database-schema.md](../database-schema.md))

Partner bazlı **outbound webhook** abonelikleri: sistemdeki olaylar partnerın verdiği URL'e
HMAC imzalı POST edilir. Yönetim admin panelindedir ("Entegrasyonlar" sayfası).

## Olaylar

| Event | Tetikleyen |
|-------|-----------|
| `alarm.created` | `AlarmEvaluationService` — yeni alarm açıldığında |
| `alarm.resolved` | `AlarmEvaluationService` — alarm normale döndüğünde |
| `device.online` | `DeviceAuthService` — offline cihaz tekrar bağlandığında (HTTP **ve** MQTT) |
| `device.offline` | `DeviceStatusMonitorService` — `lastSeenAt` eşiği aşıldığında |

Olaylar yalnızca **partnera atanmış** cihazlar için gönderilir (`dispatchToPartner`).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/admin/webhooks` | Admin | Webhook abonelikleri |
| GET | `/admin/webhooks/:id` | Admin | Abonelik detayı |
| POST | `/admin/webhooks` | Admin | Abonelik oluşturur (`url`, `events[]`, partner) |
| PUT | `/admin/webhooks/:id` | Admin | Abonelik günceller |
| DELETE | `/admin/webhooks/:id` | Admin | Abonelik siler (soft delete) |
| GET | `/admin/webhooks/:id/deliveries?limit=` | Admin | Teslimat geçmişi — en yeni önce, varsayılan 50, en fazla 200 |
| POST | `/admin/webhooks/:id/test` | Admin | Test olayı gönderir |

## Hedef adres güvenliği (SSRF)

API, kullanıcının girdiği URL'ye istek attığı için hedef adres kısıtlanır
(`utils/webhook-url-guard.ts`):

| Kural | Production | Geliştirme |
|-------|-----------|------------|
| Şema | yalnızca `https` | `http` de kabul |
| Özel / loopback / link-local / metadata (`169.254.169.254`) adresler | **reddedilir** | kabul (yerel dinleyici için) |
| URL içinde kullanıcı adı / parola | reddedilir | reddedilir |
| Redirect (3xx) | takip edilmez, hata sayılır | aynı |

- Kontrol iki aşamalıdır: kayıt anında (şema + IP-literal/localhost → `400 admin.webhooks.error.unsafeUrl`)
  ve **her gönderimde** DNS çözümüyle. Hostname'in çözüldüğü adreslerin **tamamı** genel olmalıdır.
- Bağlantı doğrulanmış IP'ye **pin**'lenir — DNS rebinding ile kontrol sonrası başka adrese gidilemez.
- Güvensiz hedef kalıcı hatadır: teslimat yeniden denenmeden `failed` olur.
- Politika `WEBHOOK_ALLOW_HTTP` / `WEBHOOK_ALLOW_PRIVATE_TARGETS` ile açıkça ezilebilir
  (varsayılan: production'da `false`, diğer ortamlarda `true`).

> Partnerın kendi `webhookUrl` alanı [partners](partners.md) modülünde set edilir; orada kayıt anı
> kontrolü yoksa bile dispatcher her gönderimde aynı kuralları uygular.

## İmza doğrulama (partner tarafı)

- Başlıklar: `x-animaiot-event`, `x-animaiot-signature: sha256=<hex>` — gövdenin ham baytları üzerinde
  partnerın **webhook secret**'ı (`whsec_...`) ile HMAC-SHA256.
- Gövde: `{ event, timestamp, data }`. `timestamp` imzalı gövdenin içindedir; alıcı tekrar oynatmayı
  (replay) bu alanla sınırlayabilir. Yeniden denemelerde gövde (ve `timestamp`) **aynı** kalır.
- İmzayı sabit zamanlı karşılaştırın (`timingSafeEqual`).
- Lokal test: `npm run sim -- webhook-listen <whsec_...>` ([simulator](../panels/simulator.md)).

## Teslimat ve yeniden deneme

- Her teslimat `webhookdeliveries` koleksiyonuna yazılır (durum, deneme sayısı, yanıt kodu, yanıtın
  ilk 1000 karakteri). Kayıtlar **30 gün** sonra otomatik silinir (TTL).
- Gönderim asenkrondur; hata alarm/telemetri akışını bloklamaz.
- **Kalıcı retry:** başarısız deneme üstel bekleme ile yeniden planlanır
  (`WEBHOOK_RETRY_DELAY_MS × 2^(deneme−1)`, ±%20 jitter, en fazla 1 saat; toplam `WEBHOOK_MAX_ATTEMPTS`).
  Retry durumu (`attempt`, `nextAttemptAt`) DB'dedir — süreç yeniden başlasa da teslimat `pending`
  takılı kalmaz; 15 saniyede bir çalışan iş süresi gelenleri yeniden sürer.
- Her teslimat atomik kilitle (`lockedUntil`) üstlenilir; birden fazla instance aynı teslimatı iki kez göndermez.
- **Eşzamanlılık sınırı:** aynı anda en fazla `WEBHOOK_MAX_CONCURRENCY` gönderim. Toplu olaylarda
  (ör. kitlesel offline) fazlası kuyruğa girer; kuyruk dolarsa periyodik işe bırakılır.
- Tek bir zaman aşımı (`WEBHOOK_TIMEOUT_MS`) bağlantı + başlıklar + **gövdenin tamamını** kapsar;
  yanıt gövdesinden en fazla 64 KB okunur.

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
|----------|-----------|----------|
| `WEBHOOK_TIMEOUT_MS` | `10000` | İstek başına toplam zaman aşımı |
| `WEBHOOK_RETRY_DELAY_MS` | `30000` | Üstel beklemenin taban süresi |
| `WEBHOOK_MAX_ATTEMPTS` | `5` | Toplam deneme sayısı |
| `WEBHOOK_MAX_CONCURRENCY` | `10` | Eşzamanlı gönderim sınırı |
| `WEBHOOK_ALLOW_HTTP` | prod `false` | `http://` hedeflere izin |
| `WEBHOOK_ALLOW_PRIVATE_TARGETS` | prod `false` | Özel/loopback hedeflere izin |
