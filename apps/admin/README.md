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

### 2.5 Dil Yapılandırması (i18n)
*   Admin paneli sabit **Türkçe** dil ayarıyla çalışmaktadır ([index.ts](file:///c:/Users/user/Desktop/Github-Repo/animalOT/apps/admin/src/core/i18n/index.ts)).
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
      └─► (Yeni Firmaları Onaylar) ────────► [ Firma Veritabanı ] (Status: "active")
```

---

## 4. Geliştirme ve Çalıştırma

### 4.1 Kurulum Adımları
1.  Kök dizinde bağımlılıkları yükleyin:
    ```bash
    npm install
    ```
2.  Gerekli olması durumunda `.env` yapılandırmasını yaparak `VITE_API_URL` değişkeninin NestJS API sunucusunu gösterdiğinden emin olun.

### 4.2 Geliştirme Komutları
```bash
# Geliştirme sunucusunu başlat (Vite)
npm run dev

# Projeyi derle (Production build + TypeScript kontrolü)
npm run build

# Kod kalitesi kontrolü (Lint)
npm run lint
```
