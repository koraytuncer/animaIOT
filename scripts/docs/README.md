# Doküman betikleri

`docs/kullanim-kilavuzu.html` (ekran görüntülü kullanım kılavuzu), `docs/tanitim.html` ve kök README'nin kullandığı
`docs/images/screens/` görselleri bu betiklerle üretilir. Hepsi **ayrı bir demo veritabanına** bağlı, ayrı portlarda çalışan bir API ve panellere karşı
koşar; geliştirme ya da canlı veritabanına karşı çalıştırmayın (kayıt, cihaz ve telemetri üretirler).

| Betik | Ne yapar |
|-------|----------|
| `guide-seed.mjs` | Demo verisi: partnerler, 12 cihaz, profiller, gateway'ler, webhook, firmware + OTA, çiftçi, 2 çiftlik, 10 hayvan, cihaz sahiplenme ve atama, destek talepleri, 7 günlük telemetri. Çıktı `GUIDE_OUT/state.json` |
| `guide-shots.mjs` | Playwright ile panellere giriş yapar, her ekranı ve başlıca diyalogları 1440×900 / tr-TR JPEG olarak `GUIDE_OUT/shots/` altına çeker |
| `guide-content.mjs` | Kılavuz metinleri (menü/düğme adları panellerdeki gerçek metinlerle aynı olmalı) |
| `guide-content.en.mjs` | İngilizce kılavuz metinleri — `guide-content.mjs` ile aynı yapı ve görsel adları (farklıysa `build-guide.mjs` hata verir). Web/partner düğme adları `locales/en`'den; admin Türkçe olduğu için admin adları Türkçe + İngilizce açıklama |
| `build-guide.mjs` | Metinlerden `docs/kullanim-kilavuzu.html` (TR) ve `docs/user-guide.html` (EN) üretir, görselleri `docs/images/screens/<ad>.jpg` olarak kopyalar; `--embed-tanitim` ile `docs/tanitim.html` ve `docs/overview.html` görsellerini de günceller, `--embed` ile görselleri HTML'e gömer (e-posta için tek dosya) |
| `build-erd.mjs` | Teknik dokümandaki veritabanı diyagramlarını (SVG) üretir: `node scripts/docs/build-erd.mjs docs/teknik-dokumantasyon.html` ve aynısı `docs/technical-docs.html` için; demo ortamı gerektirmez. Şema değişince kutu/alan listesini güncelleyip iki dosya için de çalıştırın |

## Yeniden üretmek

Gereksinim: MongoDB replica set (`apps/api/README.md`), kökte `npm install` (Playwright kök devDependency'sidir;
tarayıcı yoksa `npx playwright install chromium`).

```bash
# 0) Klasör ve demo veritabanı
export GUIDE_OUT=/tmp/animaiot-guide          # Windows: geçici bir klasör
export DB="mongodb://localhost:27017/animaiot_guide?replicaSet=rs0"

# 1) Migration'lar (admin hesabı, demo partneri, şehir listesi, hayvan türleri) — apps/api içinde
cd apps/api && MONGO_URI="$DB" npm run migrate

#    API — 3100 portunda, demo veritabanıyla (apps/api içinde).
#    `nest start` kullanmayın: dist'i siler, aynı anda çalışan geliştirme API'nizi bozar.
cd apps/api
PORT=3100 MONGO_URI="$DB" NODE_ENV=development \
  CORS_ORIGINS="http://localhost:5183,http://localhost:5184" \
  DEVICE_RATE_LIMIT_PER_MIN=1000000 DEVICE_RATE_LIMIT_IP_PER_MIN=10000000 \
  FIRMWARE_STORAGE_PATH="$GUIDE_OUT/firmware" MQTT_CLIENT_ID=animaiot-guide-docs \
  WEBHOOK_ALLOW_HTTP=true WEBHOOK_ALLOW_PRIVATE_TARGETS=true \
  npx ts-node src/main.ts

# 2) Paneller — üretim derlemesi, API'ye 3100 üzerinden proxy
cd apps/web   && npx vite build --outDir "$GUIDE_OUT/web-dist" --emptyOutDir
API_PROXY_TARGET=http://localhost:3100 npx vite preview --outDir "$GUIDE_OUT/web-dist" --port 5183 --strictPort
cd apps/admin && npx vite build --outDir "$GUIDE_OUT/admin-dist" --emptyOutDir
API_PROXY_TARGET=http://localhost:3100 npx vite preview --outDir "$GUIDE_OUT/admin-dist" --port 5184 --strictPort

# 3) Kökten: veri → görseller → HTML
GUIDE_API=http://localhost:3100/api GUIDE_MONGO_URI="$DB" node scripts/docs/guide-seed.mjs
node scripts/docs/guide-shots.mjs            # ya da: farmer | partner | admin
node scripts/docs/build-guide.mjs --embed-tanitim
```

Bittiğinde API ve önizleme süreçlerini kapatın; demo veritabanını isterseniz silin
(`mongosh "$DB" --eval "db.dropDatabase()"`).

## Notlar

- `guide-seed.mjs` tekrar çalıştırılmak üzere tasarlanmadı; temiz bir demo veritabanıyla başlayın.
- `GUIDE_MONGO_URI` verilirse seed, atama başlangıçlarını geriye çeker; böylece hayvan detayındaki grafik 7 günlük
  geçmişi gösterir (grafik yalnızca atama penceresindeki telemetriyi gösterir). Verilmezse grafik boş kalır.
- Cihazlar ~2 dk veri göndermezse çevrimdışı görünür; `guide-shots.mjs` her panelden önce tüm demo cihazları için
  taze bir okuma gönderir.
- Ateş ve zayıf pil örnekleri seed'de 4. ve 5. çiftçi cihazına tanımlıdır (`profile: 'fever' | 'low-battery'`).
- Kılavuza yeni ekran eklemek: `guide-shots.mjs` listesine `[ad, yol]`, `guide-content.mjs` ilgili gruba
  `[ad, başlık, açıklama, [işlemler], ipucu]` ekleyin, sonra `build-guide.mjs`'i çalıştırın. Görseli bulunamayan
  maddeler kılavuzda görselsiz çıkar ve betik eksikleri listeler.
- `docs/tanitim.html` içinde `<!-- SHOT:<ad> -->` yorumu olan figürlere görsel gömülür; görseli olmayan figür CSS ile
  gizlenir (şu an mobil görseli çekilmiyor).
