# AnimaIOT - Admin Dashboard

Bu dizin, sistem yöneticilerinin (SuperAdmin) cihaz kütüğünü, cihazların firmalara sevk edilmesini, kurumsal firma başvurularının onaylanmasını ve sistem ayarlarını yönettiği **React 19 + Vite** yönetim panelidir.

---

## 1. Genel Bakış ve Amaç

Admin paneli, AnimaIOT platformunun donanım üretimi, satışı ve entegrasyon süreçlerinin merkezidir. Bireysel çiftçilere satılan veya kurumsal firmalara sevk edilen tüm IoT cihazlarının (tasmaların) ilk kütük kaydı, claim token'ları ve durumları buradan yönetilir.

---

## 2. Temel Özellikler (Features)

### 2.1 Cihaz Kütüğü Yönetimi (Device Registry)
*   **Tekil Cihaz Ekleme**: Benzersiz `deviceCode` (STM32 seri no) ve otomatik/manuel üretilen `claimToken` (QR kod eşleme anahtarı) ile cihaza ait donanım (`hwVersion`) ve firmware (`fwVersion`) versiyonlarının kaydedilmesi.
*   **Toplu Cihaz Yükleme (Bulk Import)**: Üretim bantlarından çıkan cihaz serilerinin CSV/JSON dosyaları aracılığıyla toplu olarak sisteme girilmesi.
*   Cihaz Yaşam Döngüsü Takibi: Cihazların durumlarını (`produced`, `shipped`, `assigned`, `pending`, `active`, `blocked`, `retired`) listeleme, filtreleme ve güncelleme.

### 2.2 Cihaz Sevkiyatı ve Firmalara Atama (Device Provisioning)
*   Üretilmiş durumdaki (`produced`) cihazların, satışı yapılan firmalara sevk edilmesi (`shipped`) ve sistemsel olarak firmaya atanması (`assigned`).
*   Firmalara atanan cihazların firma panellerinde listelenebilir hale gelmesi.

### 2.3 Kurumsal Firma Yönetimi (Firm Management)
*   Platforma kayıt olmak için başvuran kurumsal firmaların başvurularını inceleme.
*   Firmayı onaylama (durumunu `pending` -> `active` yapma) ve firma entegrasyonu için ilk **API Key** ve **Webhook Secret** anahtarlarını üretme.
*   Firmaların durumlarını askıya alma (`suspended`) veya pasifleştirme.

### 2.4 Dinamik Entegrasyon ve Bootstrap Ayarları
*   Her cihazın telemetri verisini nereye göndereceğini (`targetEndpoint`) ve haberleşme protokolünü (`http` veya `mqtt`) admin paneli üzerinden ayarlama.
*   Bir parti cihaza toplu olarak hedef webhook veya MQTT sunucu bilgisi atama. Cihazlar bir sonraki açılışta bootstrap endpoint'imiz üzerinden bu yeni hedefleri otomatik öğrenirler.

### 2.5 OTA & Firmware Yönetimi
*   Firmware binary dosyalarının (.bin, .hex) yüklenmesi, versiyonlanması ve donanım tipine göre gruplanması.
*   **Rollout (Kademeli Dağıtım)**: Güncellemeyi belirli firmalara veya cihaz gruplarına zamanlanmış olarak gönderme.
*   Güncelleme geçmişi takibi: hangi cihaz güncellemeyi başarıyla aldı, hangisi başarısız oldu.

### 2.6 Aktivite Logları (Audit Logs)
*   Yönetim panelinde yapılan tüm işlemlerin (firma onayı, cihaz ataması, API anahtarı yenileme vb.) denetim günlüğü.
*   Aksiyon tipi, yönetici kullanıcı ve tarih aralığına göre filtreleme.

### 2.7 Ekip & Yetkiler (Admin User Management)
*   Admin paneline erişimi olan sistem yöneticilerinin (SuperAdmin, Admin, Destek, Gözlemci) CRUD yönetimi.
*   Rol tabanlı erişim kontrolü (RBAC) ile farklı yetki seviyeleri.

### 2.8 Entegrasyonlar & Webhook'lar
*   Sistem genelinde global webhook tanımları: URL, event seçimi, otomatik secret üretimi.
*   Webhook teslimat logları: her gönderimin HTTP durum kodu, süre ve hata detayı.
*   "Test Gönder" özelliği ile webhook bağlantısını doğrulama.

### 2.9 Sistem Ayarları
*   Platform genelinde geçerli parametreler: varsayılan gönderim aralığı, firma başına maks cihaz sayısı, oturum zaman aşımı.
*   Alarm eşik değerleri: sıcaklık, nem ve pil seviyesi limitleri.
*   SMTP/E-posta ayarları ve test e-postası gönderme.

### 2.10 Gateway / Baz İstasyonu Yönetimi (Hazır — Pasif)
*   LoRa gateway'lerin durum (Online/Offline/Bakım), sinyal kalitesi, konum ve bağlı cihaz bilgilerinin yönetimi.
*   **Not**: Kod tam olarak yazılmıştır ancak sidebar menüsü ve route tanımları yorum satırında beklemektedir. Aktifleştirmek için `NavMain.tsx` ve `AppRoutes.tsx` dosyalarındaki ilgili satırların yorum işaretleri kaldırılmalıdır.

### 2.11 Dil Yapılandırması (i18n)
*   Admin paneli sabit **Türkçe** dil ayarıyla çalışmaktadır.
*   Giriş, çıkış, tablolar, onay pencereleri ve arayüz butonları tamamen Türkçe yerelleştirmeyle tasarlanmıştır.

---

## 3. Sistem Veri Akışındaki Rolü

Admin Dashboard'un platform genelindeki operasyonel veri akışındaki yeri şu şekildedir:

```
[ Admin (SuperAdmin) ]
      │
      ├─► (Yeni Cihaz Kütükleri Ekler) ────► [ Cihaz Kütüğü DB ] (Status: "produced")
      │
      ├─► (Firmaya Cihaz Paketleri Atar) ──► [ Cihaz Kütüğü DB ] (Status: "assigned")
      │
      ├─► (Yeni Firmaları Onaylar) ────────► [ Firma Veritabanı ] (Status: "active")
      │
      ├─► (Firmware Yükler & Dağıtır) ────► [ Firmware DB ] ──► [ Cihaz OTA ]
      │
      ├─► (Webhook Tanımlar) ──────────────► [ Webhook DB ] ──► [ Event Dispatch ]
      │
      └─► (Sistem Ayarları Günceller) ─────► [ Settings DB ]
```

---

## 4. Sidebar Menü Yapısı

```
Menü
├── Genel Bakış          /
├── Cihazlar             /devices
├── Firmalar             /firms
├── Destek               /tickets

Yönetim & Altyapı
├── OTA & Firmware       /firmware
├── (Gateway'ler)        /gateways       ← yorum satırı, aktifleştirmeye hazır
├── Ekip & Yetkiler      /admin-users

Sistem
├── Aktivite Logları     /audit-logs
├── Entegrasyonlar       /integrations
├── Sistem Ayarları      /settings
```

---

## 5. Geliştirme ve Çalıştırma

### 5.1 Kurulum Adımları
1.  Kök dizinde bağımlılıkları yükleyin:
    ```bash
    npm install
    ```
2.  Gerekli olması durumunda `.env` yapılandırmasını yaparak `VITE_API_URL` değişkeninin NestJS API sunucusunu gösterdiğinden emin olun.

### 5.2 Geliştirme Komutları
```bash
# Geliştirme sunucusunu başlat (Vite)
npm run dev

# Projeyi derle (Production build + TypeScript kontrolü)
npm run build

# Kod kalitesi kontrolü (Lint)
npm run lint
```
