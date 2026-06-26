# AnimaIOT - NestJS REST API Backend

Bu dizin, **AnimaIOT / HeyeIO** platformunun tüm iş mantığını, veritabanı ilişkilerini, cihaz entegrasyonlarını ve veri yönetim süreçlerini barındıran **NestJS** backend API sunucusudur.

---

## 1. Genel Mimari ve Teknoloji Yığını

*   **Framework**: NestJS (TypeScript tabanlı, modüler yapı)
*   **Veritabanı**:
    *   **MongoDB**: Operasyonel veri saklama (Kullanıcılar, Çiftlikler, Hayvanlar, Cihaz Kütüğü vb.) için **Mongoose ODM** ile kullanılır.
    *   **TimescaleDB**: Zaman serisi telemetri verilerinin yüksek performansla saklanması ve arşivlenmesi için altyapı sunar.
*   **İletişim**: REST API (HTTP/HTTPS) ve IoT haberleşmesi için MQTT (entegrasyonu hazır).
*   **Çoklu Dil (i18n)**: `nestjs-i18n` kütüphanesi ile tüm hata ve başarı mesajları 6 dilde (`tr`, `en`, `az`, `es`, `ru`, `de`) yönetilir.

---

## 2. Modüller ve Özellikler

API sunucusu, monorepo prensiplerine uygun olarak modüler bir şekilde tasarlanmıştır:

### 2.1 auth (Kimlik Doğrulama)
*   JWT tabanlı stateless kimlik doğrulama.
*   Bireysel (`individual`), Kurumsal Firma (`company`) ve Sistem Yöneticisi (`admin`) olmak üzere 3 farklı hesap tipi desteği.
*   Kullanıcının tercih ettiği dil (`language`) ve ülkenin (`country`) kayıt sırasında kaydedilmesi ve oturum açma sırasında istemciye döndürülmesi.

### 2.2 cities (Çoklu Ülke ve Konum Yönetimi)
*   Türkiye (TR), Azerbaycan (AZ), İspanya (ES), Rusya (RU) ve Almanya (DE) konum hiyerarşileri (İl/İlçe, Oblast/Rayon, Bölge/Eyalet vb.).
*   ISO 3166-2 standardıyla uyumlu şehir kodları ve MongoDB üzerinde `{ countryCode: 1, code: 1 }` şeklinde tanımlanmış bileşik benzersiz dizin (compound unique index).
*   Seçilen ülkeye göre filtreli konum taxonomy API'si (`GET /cities?country=TR`).

### 2.3 farms (Çiftlik Yönetimi)
*   Kullanıcı bazlı çiftlik oluşturma, güncelleme ve silme (CRUD).
*   Çiftliğe şehir ve ilçe ataması yapıldığında, backend tarafında ilgili şehrin bağlı olduğu ülkenin otomatik olarak çözümlenerek `countryCode` alanına kaydedilmesi.

### 2.4 animals (Hayvan Yönetimi)
*   Hayvan envanteri yönetimi (tür, ırk, cinsiyet, doğum yılı, küpe no).
*   Küpe numarası (`earTag`) bazında çiftlik genelinde benzersizlik kontrolü.
*   Hayvan durum takibi: Aktif (`active`), Hasta (`sick`), Satıldı (`sold`), Ölü (`dead`).

### 2.5 devices (Cihaz Kütüğü)
*   Sistem yöneticisi (SuperAdmin) kontrolündeki ana cihaz kütüğü.
*   STM32 işlemci seri numaralarından türetilen benzersiz `deviceCode` ve sahiplenme için tek kullanımlık `claimToken` verileri.
*   Cihaz yaşam döngüsü durumları: `produced` (üretildi), `shipped` (sevk edildi), `assigned` (firmaya atandı), `pending` (künye bekleniyor), `active` (aktif), `blocked` (engellendi), `retired` (emekli).

### 2.6 assignments (Cihaz-Hayvan Atamaları)
*   Cihazların hayvanlara atanması ve atamalarının sonlandırılması.
*   Cihazın hayvana atanmasıyla birlikte cihaz durumunun otomatik olarak `active` yapılması.
*   Atama geçmişinin (tarih, sonlanma nedeni vb.) veritabanında saklanması.

### 2.7 telemetry (IoT Telemetri Ingestion)
*   IoT cihazlarından veya lokal agent'lardan gelen canlı sensör verilerinin (adım sayısı, vücut sıcaklığı, nabız, kan oksijeni, aktivite, pil seviyesi vb.) kabul edildiği yüksek hacimli HTTP endpoint'leri.
*   Gelen verilerin doğrulanması, TimescaleDB/MongoDB ortamlarına kaydedilmesi ve kurumsal firmaların kayıtlı webhook adreslerine anlık olarak yönlendirilmesi.

### 2.8 firms (Firma Yönetimi)
*   Kurumsal firmaların API Key ve Webhook Secret yönetimi.
*   Webhook URL kaydı ve API üzerinden firma dış yazılımlarının doğrulanması (HMAC-SHA256 imzalı istekler).
*   Firma sürü yönetim yazılımlarının doğrudan atama yapabilmesi için API Key doğrulamalı `/api/assignments/firm` endpoint'i.

### 2.9 bootstrap (Cihaz Yapılandırma Öğrenme)
*   Fabrikadan çıkan tüm cihazların ilk açılışta veya ağ değişikliğinde bağlandığı ortak endpoint.
*   Cihazların hangi telemetri sunucusuna (`targetEndpoint`) ve hangi protokol ile veri göndereceğini dinamik olarak öğrenmesini sağlar.

### 2.10 ota (Firmware Güncelleme)
*   Cihazların güncel firmware versiyonlarını sorgulayabileceği ve yeni binary dosyalarını çekebileceği OTA (Over-the-Air) altyapısı.

### 2.11 admin (Genişletilmiş Yönetim Modülü)
Mevcut firma, cihaz ve destek talebi yönetimine ek olarak aşağıdaki alt modüller eklenmiştir:

#### OTA & Firmware Yönetimi (`/admin/firmware`)
*   Firmware binary dosyalarının versiyonlanması, donanım tipine göre gruplanması ve SHA256 checksum hesaplanması.
*   **Rollout (Kademeli Dağıtım)**: Belirli firmalara veya cihaz gruplarına zamanlanmış firmware dağıtımı oluşturma.
*   Güncelleme geçmişi: cihaz bazında başarı/başarısızlık kaydı.

#### Aktivite Logları (`/admin/audit-logs`)
*   Yönetim panelinde yapılan tüm işlemlerin denetim günlüğü (firma onayı, cihaz ataması, API anahtarı yenileme, ayar değişikliği vb.).
*   Aksiyon tipi, yönetici ve tarih aralığına göre filtreleme.

#### Ekip & Yetkiler (`/admin/users`)
*   Admin paneline erişimi olan sistem yöneticilerinin CRUD yönetimi.
*   Rol tabanlı erişim: `superadmin`, `admin`, `support`, `observer`.
*   Bcrypt ile şifre hash'leme, passwordHash alanı yanıtlardan çıkarılır.

#### Entegrasyonlar & Webhook'lar (`/admin/webhooks`)
*   Global webhook tanımları: URL, event listesi, otomatik `whsec_` secret üretimi.
*   Webhook teslimat logları: HTTP durum kodu, süre, hata detayı.
*   Test endpoint'i ile webhook bağlantısını doğrulama.

#### Sistem Ayarları (`/admin/settings`)
*   Platform genelinde geçerli parametreler: varsayılan gönderim aralığı (`intervalSec`), alarm eşik değerleri, bakım modu, firma başına maks cihaz.
*   SMTP/E-posta ayarları: sunucu, port, kimlik bilgileri (şifre maskelenir), test e-postası.

#### Gateway / Baz İstasyonu Yönetimi (`/admin/gateways`)
*   LoRa gateway'lerin durum (online/offline/maintenance), sinyal kalitesi, konum ve frekans bilgileri.
*   Gateway'e bağlı cihazları `lora.gateway` alanı üzerinden otomatik eşleştirme.

---

## 3. Sistem Veri Akışları (Data Flows)

Platformun IoT cihazları, lokal agent'lar ve kurumsal sistemlerle olan temel veri akış diyagramları ve senaryoları aşağıda açıklanmıştır:

### 3.1 Telemetri Veri Akışı
Cihazların sahadan topladığı verilerin buluta ve üçüncü taraf firmalara ulaşma akışıdır:

```
[ IoT Cihazı ] (STM32 + LoRa/WiFi)
      │
      ▼ (HTTP POST / Telemetri Paketi)
[ Lokal Agent (Çiftlik İçi PC) ] (SQLite / İnternet yokken tamponlama)
      │
      ▼ (Bulut API - HTTP POST /api/telemetry)
[ Bulut API Sunucusu (NestJS) ]
      │
      ├─► [ Operasyonel / Zaman Serisi DB ] (MongoDB / TimescaleDB)
      │
      ├─► [ Canlı Dashboard Grafikleri ] (Zustand & React Query ile Arayüz)
      │
      └─► [ Firma Webhook Gönderimi ] (İmzalı HTTPS POST + HMAC-SHA256)
                │
                ▼
          [ Firma Sürü Yazılımı ]
```

### 3.2 Bootstrap Akışı
Yeni üretilen veya konfigürasyonu sıfırlanan bir cihazın ağa katılım akışıdır:

```
[ Cihaz Açılışı ]
      │
      ▼ (POST /api/bootstrap { deviceCode, claimToken })
[ Bootstrap Servisi ]
      │
      ├─► Cihazın durumunu ve geçerliliğini kontrol et
      ├─► Cihaz bir firmaya atanmışsa firmanın webhook endpoint'ini oku
      │
      ▼ (Yanıt: targetEndpoint, targetType, intervalSec)
[ Cihaz Ayarları Kaydeder ] ──► (Artık telemetrileri bu adrese gönderir)
```

### 3.3 QR Kod / Manuel Cihaz Sahiplenme (Claim) Akışı
Bireysel çiftçinin satın aldığı cihazı kendi sistemine bağlama akışıdır:

```
[ Çiftçi Kamerası ] ──► (QR okur: "deviceCode:claimToken")
      │
      ▼ (Mobil/Web Arayüz üzerinden POST /api/claim)
[ Claim Modülü ]
      │
      ├─► Token doğruluğunu ve cihazın boşta olup olmadığını kontrol et
      ├─► Cihazı kullanıcının çiftliğine bağla
      ├─► claimToken değerini geçersiz kıl (Tek kullanımlık güvenlik)
      │
      ▼ (Durum: "shipped/assigned" ──► "pending" veya "active")
[ Cihaz Kullanıcı Envanterinde Görünür ]
```

---

## 4. Kurulum ve Çalıştırma

### 4.1 Ön Gereksinimler
*   Node.js v20+
*   Çalışır durumda bir MongoDB sunucusu
*   Redis sunucusu (isteğe bağlı, şema hazır)

### 4.2 Kurulum Adımları
1.  Bu dizin içerisindeki `.env.example` dosyasını `.env` olarak kopyalayın:
    ```bash
    cp .env.example .env
    ```
2.  `.env` dosyasındaki `MONGO_URI`, `JWT_SECRET` ve diğer yapılandırma parametrelerini kendi ortamınıza göre düzenleyin.
3.  Monorepo kök dizininde bağımlılıkları yükleyin:
    ```bash
    npm install
    ```

### 4.3 Çalıştırma Komutları
API sunucusunu geliştirmek veya canlıda çalıştırmak için aşağıdaki komutları kullanabilirsiniz:

```bash
# Geliştirme modu (Watch mode)
npm run start:dev

# Üretim ortamı için derleme (Build)
npm run build

# Üretim modunda çalıştırma
npm run start:prod

# Veritabanı Migration/Seed çalıştırma
npm run migrate
```
