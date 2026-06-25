# HeyeIO — Tam Mimari ve Veri Akış Dokümanı

## 1. Sistem Genel Bakış

Multi-tenant SaaS platform. Büyükbaş hayvancılık IoT yönetimi.
Üç ana kullanıcı tipi: **Admin**, **Firma**, **Bireysel kullanıcı (çiftçi)**.

---

## 2. Teknoloji Yığını

```
Backend      : NestJS (REST API + HTTP Consumer)
Veritabanı   : MongoDB (operasyonel) + TimescaleDB (telemetri/arşiv)
Cache        : Redis
Protokol     : HTTP (cihaz → sistem), HTTPS (sistem → firma webhook)
Mobile       : React Native
Frontend     : Vite + React + shadcn/ui
Admin UI     : Vite + React + shadcn/ui (ayrı app)
Depolama     : S3 uyumlu nesne depolama
```

---

## 3. Monorepo Yapısı

```
apps/
  api/      → NestJS backend (tüm modüller)
  web/      → Bireysel + Firma kullanıcı arayüzü
  admin/    → Admin dashboard (cihaz kütüğü yönetimi)
  mobile/   → React Native (bireysel kullanıcı + QR claim)
  agent/    → Endüstriyel PC'de çalışan lokal senkronizasyon servisi
packages/
  types/    → Paylaşılan tipler
```

---

## 4. Kullanıcı Rolleri

| Rol | Açıklama |
|-----|----------|
| `superAdmin` | Sistem yöneticisi, tüm erişim |
| `company` | Firma hesabı, kendi cihazlarını yönetir |
| `farmOwner` | Çiftlik sahibi |
| `viewer` | Sadece okuma |

---

## 5. Cihaz Donanım Bilgileri

```
İşlemci       : STM32L151CB6 (ultra düşük güç)
Haberleşme    : WiFi (ESP8266) + LoRa
Protokol      : HTTP (ileride MQTT)
TLS           : Data sheet destekliyor, henüz test edilmedi
Veri sıklığı  : Saatte 1 VEYA her 300 adımda 1 (hangisi önce)
Veri tipi     : Cihaz üzerinde işlenmiş, kullanıma hazır veri
OTA           : İlk versiyonda yok, fiziksel güncelleme
Pil ömrü      : 3 yıl hedef (ileride solar panel)
Kimlik        : İşlemci seri numarası (unique, fabrikadan geliyor)
```

### Cihaz Sensörleri
- 3 eksenli jiroskop (sabit, dahili)
- Nabız + kan oksijen sensörü (harici)
- Analog sıcaklık sensörü
- İsteğe bağlı ek sensörler (UART x2, I2C x2)

### Örnek Telemetri Payload (HTTP POST)
```json
{
  "deviceCode": "STM32-SN-XXXX",
  "timestamp": "2026-06-25T09:00:00.000Z",
  "stepCount": 312,
  "bodyTemperature": 38.4,
  "heartRate": 68,
  "bloodOxygen": 97.2,
  "activity": 74,
  "rumination": 82,
  "batteryLevel": 85,
  "signalStrength": -65
}
```
> Not: Payload formatı arkadaştan teyit alınacak, şema buna göre netleşecek.

---

## 6. Altyapı — Lokal Agent (Endüstriyel PC)

Her çiftlik/işletmede bir endüstriyel PC bulunur.
Cihazlar telemetriyi bu PC'ye gönderir, PC internet olunca buluta senkronize eder.

### Agent Görevleri
- Cihazlardan HTTP POST ile telemetri alır
- Lokal SQLite/Postgres'e yazar (internet yokken tampon)
- İnternet gelince bulut API'sine senkronize eder
- Geç gelen veriyi kaçırmaz (watermark mantığı ile)

### PC Gereksinimleri (minimum)
- Linux işletim sistemi
- 4GB RAM, 64GB SSD
- WiFi + Ethernet
- Fansız (çiftlik ortamı, toz/nem dayanımı)
- Öneri: Raspberry Pi 5 (başlangıç) veya Advantech ARK serisi (endüstriyel)

### Veri Akışı — Lokal → Bulut
```
Cihaz
  → HTTP POST → Agent (lokal PC)
  → Lokal DB (tampon)
  → İnternet varsa → Bulut API (batch sync)
  → TimescaleDB (telemetri)
```

---

## 7. Modüller

### Mevcut Modüller (değişmiyor)
- **auth** — kayıt/giriş (JWT)
- **farms** — çiftlik CRUD
- **animals** — hayvan CRUD (status: active/sick/sold/dead)
- **devices** — cihaz CRUD
- **assignments** — hayvan-cihaz ilişkisi (geçmiş korunur)
- **telemetry** — HTTP consumer + sorgu
- **ota** — firmware güncelleme

### Yeni Modüller
- **provisioning** — admin cihaz kütüğü [admin-only]
- **claim** — cihaz sahiplenme (QR / manuel)
- **firms** — firma kayıt, ayar, webhook yönetimi
- **bootstrap** — cihaz endpoint öğrenme servisi
- **alerts** — alarm üretme ve bildirim
- **archive** — gece ETL, anonimleştirilmiş veri aktarımı

---

## 8. Cihaz Yaşam Döngüsü

```
produced    → Admin registry'ye eklendi, henüz sevk edilmedi
shipped     → Firmaya sevk edildi
assigned    → Admin firmaya atadı
pending     → Firma yazılımı claim etti ama künye gelmedi
active      → Künye geldi, telemetri akıyor
blocked     → Devre dışı bırakıldı
retired     → Ömrünü tamamladı
```

### Cihaz Registry Koleksiyonu (Admin)
```
deviceCode          → Cihaz seri no (STM32 işlemci ID)
claimToken          → Rastgele, tek kullanımlık gizli kod (QR için)
status              → produced | shipped | assigned | pending | active | blocked | retired
batch               → Üretim partisi
producedAt          → Üretim tarihi
hwVersion           → Donanım versiyonu
fwVersion           → Firmware versiyonu
channel             → Satış kanalı (bireysel | firma adı)
targetEndpoint      → Telemetri hedef adresi (firma webhook veya bizim sunucu)
targetType          → http | mqtt
bootstrapState      → pending | provisioned
lastBootstrapAt     → Son bootstrap tarihi
assignedToFirmId    → Hangi firmaya atandı (varsa)
ownedByUserId       → Bireysel claim eden kullanıcı (varsa)
claimedAt           → Sahiplenme tarihi
mqttSecret          → MQTT kimlik doğrulama (ileride)
```

> Telemetri, ölçüm, hayvan bilgisi bu koleksiyonda YOK.

---

## 9. Bootstrap Akışı

Tüm cihazlar tek tip firmware ile çıkar.
İçinde tek sabit adres: **senin bootstrap endpoint'in**.

```
1. Cihaz açılır
2. POST /api/bootstrap
   { deviceCode, claimToken }
3. API doğrular: gerçek cihaz mı, bloklu mu?
4. Registry'den targetEndpoint okunur
5. Cihaza konfigürasyon döner:
   {
     targetEndpoint: "https://firma.com/api/telemetry",
     targetType: "http",
     intervalSec: 3600
   }
6. Cihaz ayarı kaydeder, artık o adrese gönderir
7. Registry: bootstrapState = "provisioned"
```

**Güvenlik:** Bootstrap'a gelen cihaz claimToken ile doğrulanır.
Sahte cihaz firmanın endpoint'ini öğrenemez.

**Esneklik:** Firma endpoint değişirse sadece registry güncellenir,
cihazlar bir sonraki bootstrap'ta yeni adresi öğrenir. Firmware değişmez.

---

## 10. Bireysel Kullanıcı Akışı

```
1. Kullanıcı kayıt olur (web veya mobil)
2. Çiftliğini oluşturur
3. Cihazı claim eder (QR veya manuel)
   → POST /api/claim { deviceCode, claimToken }
   → API: token geçerli mi? daha önce claim edilmiş mi?
   → Geçerliyse: cihaz kullanıcıya bağlanır, token kapanır
4. Hayvanını ekler (ırk, cinsiyet, doğum tarihi, bölge, küpe no)
5. Cihazı hayvana atar
   → POST /api/assignments { deviceId, animalId }
6. Cihaz "active" olur
7. Telemetri akmaya başlar
8. Dashboard'da canlı takip
```

### QR Claim Detayı
- QR içeriği: `{deviceCode}:{claimToken}`
- Mobilde kamera ile okur, sistem otomatik parse eder
- Manuel giriş de her zaman mevcut (QR yıpranabilir)
- Token tek kullanımlık, claim sonrası geçersiz

---

## 11. Firma Akışı

### 11.1 Firma Kayıt ve Onay
```
1. Firma web'den register olur (kurumsal giriş)
   → Ayrı login/register ekranı (bireysel ile ayrı)
2. Admin panelden firma onaylanır
3. Firmaya API key ve webhook secret üretilir
4. Firma ayar sayfasından webhook URL'ini girer
5. "Bağlantıyı test et" butonu ile endpoint doğrulanır
```

### 11.2 Firma Ayarlar Sayfası
```
Webhook URL      → Telemetriyi göndereceğimiz adres
API Key          → Bizim ürettiğimiz, firma kendi sisteminde kullanır
Webhook Secret   → İmzalı istek doğrulama
Test Butonu      → Endpoint çalışıyor mu kontrol eder
```

### 11.3 Admin Cihaz Atama (Admin → Firma)
```
1. Admin panelden firmaya cihaz partisi atanır
2. Cihazlar status: "assigned" olur
3. Firma kendi panelinde cihazları görür (durum, seri no, vb.)
4. Telemetri henüz akmıyor → status: "pending"
```

### 11.4 Firma Yazılımı Entegrasyonu
Firma kendi sürü yönetim yazılımından bizim API'ye bağlanır.
Çiftçi kendi yazılımında hayvana cihaz atadığında,
firma yazılımı bize künye bilgisini göndermek zorundadır.

```
POST /api/assignments/firm
Headers: { Authorization: "Bearer {apiKey}" }
Body:
{
  "deviceCode": "STM32-SN-XXXX",
  "animalBreed": "Holstein",
  "animalGender": "female",
  "birthYear": 2022,
  "region": "Konya",
  "species": "cattle"
}
```

**Künye gelmezse:** Cihaz "pending" kalır, telemetri alınır ama firmaya gönderilmez.
**Künye gelirse:** Cihaz "active" olur, telemetri firmaya webhook ile akmaya başlar.

Bu bir iş kuralı zorunluluğu — sözleşmeye yazılır ve sistem teknik olarak zorlar.

### 11.5 Telemetri → Firma Webhook
```
Cihaz → Agent (lokal PC) → Bulut API
                              ↓
                   Firma webhook URL'ine POST
                   {
                     deviceCode, timestamp,
                     stepCount, bodyTemperature,
                     heartRate, bloodOxygen,
                     activity, batteryLevel
                   }
                   Header: X-Webhook-Secret: {secret}
```

Firma gelen isteği webhook secret ile doğrular.
Telemetri firma yazılımına uğramaz, doğrudan cihazdan bize gelir,
biz de firmaya göndeririz.

---

## 12. Veri Akış Özeti (Tüm Senaryolar)

### Bireysel Kullanıcı
```
Cihaz
  → HTTP POST → Agent (lokal PC)
  → Bulut API (telemetry endpoint)
  → TimescaleDB
  → Web / Mobil dashboard
```

### Kurumsal Firma
```
Cihaz
  → HTTP POST → Agent (lokal PC)
  → Bulut API (telemetry endpoint)
  → TimescaleDB
  → Firma webhook URL (HTTPS POST)
  → Firma'nın sürü yönetim yazılımı
```

### Künye Akışı (Firma)
```
Çiftçi firma yazılımında atamasını yapar
  → Firma yazılımı POST /api/assignments/firm (künye)
  → Bizim sistemde device "active" olur
  → Künye TimescaleDB arşivine yazılır (anonim)
```

---

## 13. Alarm ve Bildirim Sistemi

### Alarm Tetikleyicileri
| Durum | Eşik |
|-------|------|
| Vücut sıcaklığı | ≥ 39°C |
| Nabız anormalliği | Normal aralığın dışı (yüksek veya düşük) |
| Aşım algılandı | Aktivite paterni tespiti |
| Pil düşüklüğü | ≤ %20 |
| Veri gelmiyor | 3 saat boyunca veri yok |
| Hareketsizlik | 3 saat ortalama aktivitenin altı |

> Not: Bu liste genişletilebilir.

### Bildirim Kanalları
- Push notification (mobil)
- Web bildirim
- E-posta (kritik alarmlar)

### Alarmı Kim Alır
- Bireysel kullanıcı → kendi hayvanının alarmını alır
- Firma → kendi cihazlarının alarmlarını alır
- Veteriner → atandığı çiftliklerin alarmlarını alır

---

## 14. Arşiv / AI Veritabanı

### Amaç
Hayvan telemetrisi + künye verisini anonim olarak biriktirip
ileride AI model eğitiminde ve veri API satışında kullanmak.

### Mimari
```
TimescaleDB (canlı) → Gece ETL Servisi → TimescaleDB (arşiv)
```

### Anonimleştirme Kuralları
- Kullanıcı kimliği, isim, çiftlik adı → ALINMAZ
- Firma kimliği → ALINMAZ
- Hayvan küpe no → ALINMAZ
- `arsiv_hayvan_id` → rastgele üretilmiş, geri dönüşü olmayan ama
  aynı hayvan için hep aynı kalan surrogate ID
- Eşleme tablosu sadece canlı DB'de durur, arşive geçmez
- Bölge (il düzeyinde) → ALINIR (iklim/coğrafya analizi için)
- Irk, cinsiyet, yaş → ALINIR

### Arşiv Tablolarında Tutulanlar
```
arsiv_hayvan_id   → surrogate, anonim
species           → tür
breed             → ırk
gender            → cinsiyet
birth_year        → doğum yılı
region            → il (anonim)
```

```
arsiv_hayvan_id   → FK
time              → timestamp (UTC)
step_count        → adım
body_temp         → vücut sıcaklığı
heart_rate        → nabız
blood_oxygen      → kan oksijeni
activity          → aktivite
rumination        → geviş getirme
```

```
arsiv_hayvan_id   → FK
event_type        → DISEASE | VACCINATION | PREGNANCY |
                    INSEMINATION | BIRTH | DEATH | TREATMENT | MATING
event_at          → olayın gerçekleştiği an (AI için bu kullanılır)
recorded_at       → sisteme girildiği an (geç giriş tespiti için)
```

### Gece ETL Servisi
- Her gece çalışır (UTC 00:00)
- Watermark mantığı: son başarılı aktarımdan sonraki kayıtları alır
- Idempotent: aynı kayıt iki kez yazılmaz
- Geç gelen veriyi kaçırmaz
- Başarısız olursa bildirim gönderir

### Kullanıcı Sözleşmesine Eklenecek Madde
"Cihaz verileri anonim olarak platform tarafından
analiz ve model geliştirme amacıyla kullanılabilir."

---

## 15. API Endpoint Özeti

### Mevcut Endpointler (değişmiyor)
```
POST   /api/auth/register
POST   /api/auth/login
CRUD   /api/farms
CRUD   /api/animals
CRUD   /api/devices
GET    /api/assignments
POST   /api/assignments
PUT    /api/assignments/:id/end
GET    /api/telemetry/latest/:animalId
GET    /api/telemetry/history/:animalId
GET    /api/ota/check
POST   /api/ota/release
```

### Yeni Endpointler
```
POST   /api/bootstrap                     → Cihaz açılışta endpoint öğrenir
POST   /api/claim                         → QR/manuel cihaz sahiplenme

POST   /api/firms/register                → Firma kayıt
GET    /api/firms/me                      → Firma bilgileri
PUT    /api/firms/settings                → Webhook URL, ayarlar
POST   /api/firms/test-webhook            → Bağlantı testi

POST   /api/assignments/firm              → Firma künye bildirimi [API Key]

GET    /api/admin/devices                 → Registry listesi [admin]
POST   /api/admin/devices                 → Tekil cihaz ekle [admin]
POST   /api/admin/devices/bulk            → Toplu cihaz ekle [admin]
PUT    /api/admin/devices/:id/status      → Durum güncelle [admin]
PUT    /api/admin/devices/:id/target      → Hedef endpoint güncelle [admin]
POST   /api/admin/devices/bulk-target     → Partiye toplu hedef ata [admin]
POST   /api/admin/firms/:id/assign        → Firmaya cihaz ata [admin]
```

---

## 16. Güvenlik

- Kullanıcı auth: JWT
- Firma auth: API Key (header: `Authorization: Bearer {apiKey}`)
- Webhook doğrulama: HMAC-SHA256 imza (`X-Webhook-Secret`)
- Bootstrap: claimToken ile cihaz doğrulama
- Tenant izolasyonu: her sorguda tenant_id kontrolü
- Admin route'ları: `super_admin` rolü guard
- TLS: tüm dış trafik HTTPS (cihaz tarafı ileride)

---

## 17. Açık Kalan Sorular

Bu kararlar henüz netleşmedi, mimari tamamlanmadan önce onaylanmalı:

1. **Payload formatı:** Cihazın gönderdiği alanların tam listesi ve isimleri
   (arkadaştan JSON örneği istendi)

2. **Lokal agent teknik detayı:** Agent cihazlardan HTTP mi alıyor,
   yoksa başka protokol mü? Kaç cihazı desteklemeli?

3. **WiFi provisioning:** Cihaz WiFi bilgisini (SSID/şifre) nasıl alıyor?
   Bootstrap sırasında mı, fiziksel olarak mı?

4. **TLS cihaz tarafı:** ESP8266 üzerinde HTTPS test edilecek,
   desteklenmiyorsa güvenlik alternatifi planlanacak

5. **LoRa kullanım senaryosu:** WiFi olmadığında LoRa devreye giriyor mu?
   LoRa gateway gerekecek mi çiftlikte?
