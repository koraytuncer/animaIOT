# AnimaIOT - Web Frontend

Bu dizin, bireysel çiftçilerin ve kurumsal firmaların hayvanlarını, çiftliklerini ve IoT cihazlarını (tasmalarını) yönettiği, canlı telemetri grafiklerini izlediği ve entegrasyon ayarlarını yönettiği **React 19 + Vite** web arayüzüdür.

---

## 1. Teknoloji Yığını

| Katman | Teknoloji | Açıklama |
| :--- | :--- | :--- |
| **Framework** | React 19 + TypeScript | Uygulamanın temel bileşen ve mantık katmanı |
| **Build & Tooling**| Vite + @tailwindcss/vite | Hızlı geliştirme ve modern derleme süreçleri |
| **UI Kit** | shadcn/ui | New York stili, minimal tasarıma sahip hazır bileşenler |
| **Primitifler** | Radix UI | Erişilebilirliği yüksek temel arayüz elemanları |
| **Styling** | Tailwind CSS v4 + CSS Custom Properties | Modern ve dinamik CSS yönetimi |
| **Font** | Geist Variable | Tek ve değişken ağırlıklı modern font ailesi |
| **Iconlar** | Lucide React | Sade ve uyumlu vektörel ikonlar |
| **State** | Zustand | Basit ve hızlı global istemci state yönetimi |
| **Server State** | TanStack React Query | HTTP isteklerinin önbelleklenmesi ve senkronizasyonu |
| **Routing** | React Router DOM v7 | Sayfa yönlendirmeleri ve yerleşim yönetimi |
| **Formlar** | React Hook Form + Zod v4 | Güvenli form yönetimi ve şema doğrulaması |
| **Tablolar** | TanStack Table | Güçlü filtreleme ve sayfalama özellikli veri tabloları |
| **Grafikler** | Recharts | Canlı telemetri ve metrik grafik çizimleri |
| **HTTP Client** | Axios | İstek interceptor'ları destekli HTTP aracı |
| **Toast** | Sonner | Kullanıcı bildirim pencereleri |
| **Tema** | next-themes (dark/light) | Gece/gündüz modu yönetimi |
| **Animasyon** | tw-animate-css | Mikro geçiş efektleri |

---

## 2. Arayüz Özellikleri (Features)

İstemci uygulaması, farklı kullanıcı rollerine göre dinamik olarak şekillenen zengin özellikler sunar:

### 2.1 Dashboard (Yönetim Paneli)
*   Toplam çiftlik, hayvan sayısı, aktif/inaktif cihaz durumu gibi genel özet kartları.
*   **Canlı IoT Takibi**: Seçili bir hayvanın son 24 saatlik adım sayısı, vücut sıcaklığı, nabız ve aktivite verilerinin grafikler (`Recharts`) üzerinden görselleştirilmesi.
*   Hayvanların sağlık durumlarının (Sağlıklı, Hasta, Şüpheli vb.) analitik dağılımı.

### 2.2 Çiftlik Yönetimi (Farm Management)
*   Çiftlik listeleme, ekleme, düzenleme ve silme.
*   **Dinamik Çoklu Ülke Seçici**: Çiftlik konumu seçilirken ülke seçimine bağlı olarak "Şehir / İlçe" (TR), "Oblast / Rayon" (RU) gibi yerel bölge etiketlerinin dinamik olarak yüklenmesi.

### 2.3 Hayvan Yönetimi (Animal Management)
*   Hayvan künyesi oluşturma (tür, cinsiyet, doğum yılı, küpe numarası).
*   Çiftliğe özel kulak küpe numarası benzersizlik doğrulaması.
*   Hayvanlara IoT cihazı (tasması) atama ve atamayı sonlandırma.

### 2.4 Cihaz Sahiplenme (Device Claiming)
*   Kullanıcıların satın aldıkları fiziksel tasmaları sisteme kaydetmesi için **QR Kod** tarama (mobil kameralı tarayıcı entegrasyonu) veya manuel **seri no + token** girişi ekranı.

### 2.5 Firma Webhook ve API Ayarları (Sadece Kurumsal Kullanıcılar)
*   Firmanın kendi sistemlerine telemetri aktarmasını sağlayan **Webhook URL** tanımı ve **Webhook Secret** anahtarı.
*   Firmanın sistem entegrasyonu için kullanacağı **API Key** oluşturma ve yenileme alanı.
*   "Bağlantıyı Test Et" butonuyla webhook altyapısının doğrulanması.

### 2.6 Çoklu Dil (i18n) Arayüzü
*   6 dil desteği: Türkçe, English, Azərbaycan, Español, Русский, Deutsch.
*   Bayraklı dil seçici dropdown bileşeni.
*   Tarihlerin ve sayısal formatların aktif dilin locale standartlarına göre otomatik biçimlendirilmesi (`date-fns` aracılığıyla).

---

## 3. İletişim ve Veri Akış Modeli (Client-Server Communication)

Frontend uygulamasının backend API sunucusu ile etkileşimi şu şekildedir:

### 3.1 İstek Doğrulama ve Dil Senkronizasyonu
```
[ Kullanıcı Girişi / Kaydı ]
      │
      ▼ (API'den token ve dil bilgisi döner)
[ i18n Senkronizasyonu ] ──► (Arayüz dilini kullanıcının tercihine göre ayarla)
      │
      ▼
[ Axios HTTP Client ] ──► (Her isteğe "Authorization: Bearer {token}" ekler)
                     ──► (Her isteğe "x-lang: {aktif_dil}" header'ı ekler)
```

### 3.2 Form Kayıt ve Telefon Numarası Formatı
Kayıt formundaki `PhoneInput` bileşeni üzerinden girilen numaralar şu şekilde işlenir:
1.  Kullanıcı popover alanından bayraklı alan kodunu seçer (örneğin Türkiye için `+90`).
2.  Sağdaki input alanına sadece rakamlardan oluşan numarasını girer.
3.  Gönderim (submit) anında iki değer birleştirilerek tek bir E.164 standart numara (`+90555XXXXXXX`) oluşturulur ve API sunucusuna yollanır.

---

## 4. Klasör Yapısı

```
src/
├── components/
│   ├── ui/           # shadcn/ui hazır bileşenleri (Button, Input vb.)
│   ├── common/       # Ortak paylaşılan bileşenler (DataTable, PageHeader vb.)
│   └── sidebar/      # Menü ve kullanıcı bilgileri bileşenleri
├── core/
│   ├── api/          # Axios istemcisi ve HTTP interceptor ayarları
│   ├── i18n/         # i18next yapılandırması ve tr, en, az, es, ru, de dil JSON'ları
│   └── layouts/      # Şablon yerleşimleri (MainLayout, AuthLayout)
├── features/         # Özellik bazlı dikey modüller
│   ├── auth/         # Giriş, Kayıt, Şifre işlemleri
│   ├── farms/        # Çiftlik işlemleri ve bileşenleri
│   ├── animals/      # Hayvan envanteri ve detay kartları
│   ├── devices/      # Cihaz claim ve eşleştirme
│   └── cities/       # Çoklu ülke konum seçicileri
├── hooks/            # Global custom React hook'lar (useIsMobile, useTheme vb.)
├── lib/
│   └── utils.ts      # Tailwind birleştirme ve stil utility'si cn()
├── store/            # Zustand global state dosyaları (authStore vb.)
└── main.tsx          # Uygulama başlangıç dosyası
```

---

## 5. Tasarım Sistemi ve Renk Paleti

Tüm renkler **OKLCH** formatında tanımlanmış olup minimal notr gri tonlarına ve dark/light uyumuna dayanmaktadır:

### 5.1 Light Mod
*   `--background`: `oklch(1 0 0)` (Arka plan beyaz)
*   `--foreground`: `oklch(0.145 0 0)` (Koyu gri ana metin)
*   `--primary`: `oklch(0.205 0 0)` (Koyu gri butonlar)
*   `--destructive`: `oklch(0.577 0.245 27.325)` (Hata/Silme rengi - turuncu/kırmızı)

### 5.2 Dark Mod
*   `--background`: `oklch(0.145 0 0)` (Koyu tema arka planı)
*   `--foreground`: `oklch(0.985 0 0)` (Açık gri ana metin)
*   `--primary`: `oklch(0.922 0 0)` (Butonlar)
*   `--sidebar-primary`: `oklch(0.488 0.243 264.376)` (Sidebar aktif mavi rengi)

---

## 6. Geliştirme ve Çalıştırma

### 6.1 Kurulum Adımları
1.  `.env.example` dosyasını kopyalayarak `.env` dosyası oluşturun:
    ```bash
    cp .env.example .env
    ```
2.  `.env` dosyasındaki `VITE_API_URL` değişkeninin API sunucunuzun çalıştığı adresi işaret ettiğinden emin olun (Örn: `http://localhost:3000`).
3.  Kök dizinde bağımlılıkları yükleyin:
    ```bash
    npm install
    ```

### 6.2 Geliştirme Komutları
```bash
# Geliştirme sunucusunu başlat (Vite)
npm run dev

# Projeyi derle (Production build + TypeScript kontrolü)
npm run build

# Yeni shadcn/ui bileşeni ekle
npx shadcn@latest add <component-name>
```
