# AnimaIOT — Cihaz Yaşam Döngüsü Süreç Raporu + Eksik Parçaların Kurulumu

## Bağlam

Cihaz simülatörü (`apps/simulator`) ve cihaz sözleşmesi (`device-gateway`) kuruldu. Artık soru şu: **gerçek dünyada bu düzen uçtan uca nasıl işleyecek?** Elimizde fiziksel cihaz var → default firmware yükleyeceğiz → animaIOT'ye bağlanacak → admin panelden yazılım/profil atayacağız → cihazı "bağlı" göreceğiz → partnerya atayacağız → partner kendi sürü yönetim yazılımına bağlayacak.

Bu doküman iki parçadan oluşur:
- **Bölüm 1 — Süreç Raporu:** operasyonun her adımı, hangi panelde ne yapılacağı, simülatörle nasıl prova edileceği. (Kullanıcının zihnindeki akış doğrulandı; büyük ölçüde **doğru**.)
- **Bölüm 2 — Eksik Parçaların Kurulumu:** (kullanıcı kararı) partner **pull (çekme) REST API'si** + simülatör **HYO cihaz-kodu düzeni** kurulacak.

Kod incelemesiyle doğrulanan gerçek durum aşağıda; mental model ile örtüşen ve örtüşmeyen noktalar işaretlendi.

---

# BÖLÜM 1 — SÜREÇ RAPORU (operasyon nasıl işleyecek)

## 0. İki katmanlı firmware modeli (mental model DOĞRU ✅)

> "cihaza STM32/sensörler çalışsın diye bir default yazılım yükleyeceğiz, bu sistemle alakalı değil, bu manuel yazılımda OTA açık kalacak, sonra animaIOT üzerinden istediğimizi yükleyeceğiz."

Bu tam olarak doğru düzen:

1. **Fabrika/default firmware (manuel, elle yüklenir — animaIOT dışında):** STM32/ESP32'ye JTAG/USB ile bir kez yazılır. Sensörleri çalıştırır **ve içinde animaIOT OTA istemcisi gömülüdür**. Bu istemci şu sözleşmeyi konuşur:
   - Açılışta `POST /api/device-gateway/bootstrap`
   - Periyodik `POST /api/device-gateway/telemetry` (veya MQTT)
   - Periyodik `POST /api/ota/check` → `download` → `ack`
   - Bu yüzden "OTA açık kalır" = default firmware bu 3 uç noktayı bilir.
2. **animaIOT OTA firmware'leri:** Admin panelden yüklenen `.bin` sürümleri. Cihaz bir kez bağlandıktan sonra istediğimiz sürümü OTA ile göndeririz.

**Simülatörün rolü:** `apps/simulator` işte bu "OTA-yetenekli default firmware"in davranış modelidir. Gerçek cihaz gelene kadar tüm akışı prova etmemizi sağlar. Simülatör kaldırılıp gerçek cihaz bağlandığında API'de **tek satır** değişmez — çünkü ikisi de aynı `device-gateway` + `ota` sözleşmesini konuşur (`device-gateway.controller.ts` yorumu bunu garanti eder).

## 1. Cihaz kodu düzeni (`HYO-A26-0001`)

Üretim algoritması: `admin-devices.service.ts:78` → `` `${prefix}-${batchCode}-${paddedNum}` `` (4 hane, sıfır dolgulu).

| Parça | Örnek | Anlam |
|---|---|---|
| prefix | `HYO` | **Bizim partnermız** (üretici) — sabit |
| batchCode | `A26` | **Parti/lot numarası** — üretim partisi |
| sıra no | `0001` | Parti içinde artan sayaç (4 hane) |

Bulk create aynı `prefix-batch` için mevcut en yüksek numarayı bulup devam eder (`admin-devices.service.ts:57-72`) — aynı partiye tekrar basınca çakışma olmaz. Her cihaza otomatik `deviceSecret` (`ds_`+hex) üretilir ve **yalnızca oluşturma yanıtında** döner (cihaz kimlik doğrulaması bununla yapılır).

## 2. Uçtan uca yaşam döngüsü (adım adım)

### Adım A — Cihazı sisteme tanımla (Admin)
- **Admin panel → Cihazlar → Toplu Oluştur:** `prefix=HYO`, `batchCode=A26`, `count=N`, `hardwareType=STM32/ESP32`.
- Sonuç: `HYO-A26-0001..000N`, her biri `status: offline`, `deviceSecret` üretilmiş.
- Bu aşamada cihaz henüz "bağlı" değil — sadece kayıtlı.

### Adım B — Cihaz animaIOT'ye bağlanır (fiziksel cihaz / simülatör)
- Cihaz açılır → `bootstrap` çağırır → `deviceSecret` doğrulanır (`device-auth.service.ts`) → `syncReportedState` **status'u `online`** yapar, `lastSeenAt` yazar → efektif config + `configHash` döner.
- **"Cihazı bağlı görme" burada gerçekleşir:** admin cihaz listesinde `offline → online`.
- Cihaz bootstrap'taki `intervalSec` ile telemetri göndermeye başlar; `telemetries` koleksiyonu dolar; partner/hayvan dashboard'ları 10 sn polling ile canlı gösterir.

### Adım C — Yazılım (firmware) atama (Admin → OTA)
- **Admin panel → OTA → Yeni Dağıtım (RolloutWizard):** firmware sürümü seç → hedef (Tüm/Partnerya Göre/Belirli Cihazlar) → zamanla → başlat.
- Rollout, hedef her cihaz için bir `FirmwareUpdateRecord` (status `pending`) oluşturur.
- Cihazın bir sonraki `POST /ota/check`'inde: pending kayıt + donanım/bootloader/kanal uyumu + `updatePolicy` OTA-açık ise → `update: true` + indirme URL'i + `sha256` döner (`ota.service.ts:34-91`).
- Cihaz indirir → sha256 doğrular → flash → `POST /ota/ack` (başarı/hata). Başarıda `currentFirmwareVersion` güncellenir; hatada 3 denemeye kadar retry, sonra `failed`.
- **Önemli:** OTA'nın çalışması için cihazın `updatePolicy`'si OTA-açık olmalı (aşağıdaki profil bunu belirler).

### Adım D — Profil (config) atama (Admin)
- **Admin panel → Cihaz → Config:** manuel alanlar **veya** bir **ConfigProfile** bağla (`configSource='profile'`).
- Profil bağlıyken `DeviceRuntimeConfigService` cihazın kendi alanlarını **profil değerleriyle geçersiz kılar** — `intervalSec`, protokol, `updatePolicy`, `updateChannel` vb. hepsi profilden gelir (`device-runtime-config.service.ts:61-91`).
- Profil değişince `configHash` değişir → cihaz bunu bir sonraki telemetri/OTA yanıtında görür → otomatik `bootstrap` ile yeni config'i çeker (simülatör bunu `checkHash` ile yapıyor — `virtual-device.ts:190`). **İkinci bir mekanizma gerekmez.**
- assign (canlı bağ) vs snapshot farkı: assign'de profil değişikliği anında cihaza yansır; snapshot'ta o anki değerler kopyalanır.

### Adım E — Cihazı partnerya atama (Admin)
- Cihaz `assignedToPartnerId` alanı ile bir partnerya atanır (toplu oluştururken `--partner`, veya cihaz düzenleme/atama akışıyla).
- N cihazı istediğin partnerya atarsın; farklı cihazlar farklı partnerlara gidebilir. (OTA rollout "Partnerya Göre" hedefi de bu alanı kullanır.)

### Adım F — Partner cihazları kendi yazılımına bağlar (Partner paneli)
- Partner **kendi panelinden** (`/partner/settings`, `/partner/devices`) sadece atanan cihazları görür (`partners.service.ts:108 getDevices`), telemetriyi canlı izler.
- **Sürü yönetim yazılımına bağlama — iki yol:**
  - **Push (webhook) — KURULU ✅:** Partner `webhookUrl` girer; animaIOT `device.online`/`device.offline` ve alarm olaylarını **HMAC imzalı** (`x-animaiot-signature`) olarak partnernın yazılımına POST eder (`webhook-dispatcher.service.ts`, `device-auth.service.ts:52`, `device-status-monitor.service.ts:60`).
  - **Pull (çekme) — ŞU AN YOK ❌:** Partnernın `apiKey`'i (`ak_...`) üretiliyor ve panelde salt-okunur gösteriliyor, **ama bu key ile veri çekilebilecek public REST API henüz yok.** → **Bölüm 2'de kurulacak.**

## 3. Cihaz "bağlı/bağlı değil" mantığı
- **Online olur:** herhangi bir `bootstrap` / `telemetry` / `ota/check` çağrısında `syncReportedState` `status=online` + `lastSeenAt` yazar.
- **Offline olur:** `DeviceStatusMonitorService` 60 sn'de bir tarar; `lastSeenAt`, `max(2×intervalSec, DEVICE_OFFLINE_GRACE_SEC=120sn)` süresinden eskiyse `offline`'a çeker ve partnerya `device.offline` webhook'u atar (`device-status-monitor.service.ts:40-74`). Yani cihaz susarsa ~2 dk içinde grileşir.

## 4. Simülatörle prova (hangi komut ne yapar)

```bash
# 1) Partiyi oluştur (admin login + bulk create + secret'ları devices.json'a yazar)
npm run sim -- provision --prefix HYO --batch A26 --count 10 --hw STM32 [--partner <partnerId>]

# 2) Filoyu ayağa kaldır (bootstrap → telemetri → OTA döngüsü)
npm run sim -- run --scenario normal --scale 10   # scale = zaman hızlandırma

# 3) Bir cihazın senaryosunu değiştir (fever/low-battery/offline/ota-fail/flappy...)
npm run sim -- scenario HYO-A26-0003 fever

# 4) Partner webhook'unu lokalde test et (HMAC doğrular)
npm run sim -- webhook-listen <whsec_...>
```

Bu akışla Adım A–F'nin tamamı gerçek cihaz olmadan prova edilebilir: provision (A) → run (B, online görünür) → admin'den rollout (C) → profil değiştir (D, configHash değişir, cihaz yeniden bootstrap eder) → partnerya ata (E) → webhook-listen ile push'u gör (F).

> **Not (Gap C):** Bu CLI komutları artık admin panelindeki **Cihaz Simülatörü** sayfasıyla sarılacak — provision/başlat/durdur/senaryo görsel olarak yapılacak; CLI yalnızca fallback/otomasyon için kalır. Tek gereken, arka planda `npm run sim -- serve` çalışıyor olması.

---

# BÖLÜM 2 — EKSİK PARÇALARIN KURULUMU

## Gap A — Partner Pull (çekme) REST API'si (apiKey ile)

**Amaç:** Partnernın sürü yönetim yazılımı, `apiKey` ile animaIOT'den cihaz/telemetri/alarm verisini **çekebilsin** (webhook push'a ek olarak). Tüm iş mantığı mevcut partner-scoped servislerde zaten var; sadece apiKey ile kimlik doğrulayan ince bir katman eklenir.

**A.1 — `ApiKeyGuard` (yeni):** `apps/api/src/common/guards/api-key.guard.ts`
- `x-api-key` header'ını okur → `PartnerModel.findOne({ apiKey })`.
- Yoksa/geçersizse `UnauthorizedException(MESSAGES.partners.error.invalidApiKey)`; `partner.status !== active` ise reddet.
- Bulunan `partnerId`'yi `req`'e iliştirir (mevcut `AuthenticatedRequest` desenine paralel `req.partner = { id }`).
- `JwtAuthGuard` emsali (`common/guards/jwt-auth.guard.ts`); modeli enjekte edebilmek için `PartnersModule` içinde sağlanır, controller seviyesinde `@UseGuards(ApiKeyGuard)`.

**A.2 — Integration controller (yeni):** `apps/api/src/modules/partners/controllers/partner-integration.controller.ts`
- Rota: `@Controller('v1')` (versiyonlu public entegrasyon yüzeyi), `@Public()` (JWT guard'ını baypas) + `@UseGuards(ApiKeyGuard)` + `@Throttle` (makul limit).
- Uçlar (hepsi mevcut servis metodlarını **aynen** çağırır, yeni iş mantığı yok):
  - `GET /api/v1/devices` → `partnersService.getDevices(partnerId)`
  - `GET /api/v1/devices/:id` → `partnersService.getDeviceDetail(partnerId, id)` (cihaz + son telemetri + geçmiş)
  - `GET /api/v1/alarms` → `alarmsService.findForPartner(partnerId)`
- Yanıt zarfı mevcut `TransformInterceptor` ile tutarlı kalır.

**A.3 — Mesaj/i18n:** `MESSAGES.partners.error.invalidApiKey` ekle → `apps/api/src/i18n/<6 dil>/partners.json` (CLAUDE.md i18n kontrol listesi).

**A.4 — Dokümantasyon:** `apps/api/src/modules/partners/README.md`'ye "Entegrasyon API (pull)" bölümü: uçlar, `x-api-key` header'ı, örnek `curl`. Partner paneli zaten apiKey'i salt-okunur gösteriyor (`partner-settings`) — frontend değişikliği gerekmez; README'de key'in artık pull için de kullanıldığı belirtilir.

**Not:** Bu tümüyle backend-additive bir eklemedir; mevcut partner JWT endpoint'lerine (`partners.controller.ts`) dokunulmaz.

## Gap B — Simülatör HYO cihaz-kodu düzeni (config dosyasını devreye al)

**Tespit:** `apps/simulator/simulator.config.json` `prefix: "HYO"` içeriyor **ama `provision` komutu bu dosyayı hiç okumuyor** — `main.ts` CLI varsayılanları `SIM`/`A`'yı kullanıyor (`main.ts:40-43`). Yani config dosyası şu an ölü.

**Kurulum:**
- `apps/simulator/src/main.ts` `provision` komutu: `simulator.config.json`'ı yükleyip **CLI verilmezse oradaki değerleri varsayılan yap** (CLI bayrağı verilirse o kazanır). Böylece `npm run sim -- provision` tek başına `HYO-A-0001...` üretir; parti için `--batch A26` override edilir.
- (Opsiyonel) `main.ts` CLI varsayılan `--prefix` değerini `SIM`→`HYO` yaparak, config yüklenemese bile doğru üretici prefix'ini garanti et.
- `simulator/README` (yoksa kısa not): gerçek kullanım `--batch <parti>` ile; parti kodları `A26`, `B01` gibi.

## Gap C — Admin panelinde "Cihaz Simülatörü" görsel kontrol arayüzü

**Amaç:** CMD yerine, admin panelinde soldaki menüden **Cihaz Simülatörü**'ne tıklayınca açılan görsel bir sayfadan; cihaz üret (provision), filoyu başlat/durdur, cihaz bazında senaryo değiştir ve canlı durumu izle.

**Mimari karar (önemli):** Admin paneli tarayıcıda çalışan bir React uygulaması; MQTT/telemetri/OTA döngülerini **çalıştıramaz** — bunlar gerçek firmware'i yansıtacak şekilde Node sürecinde (`apps/simulator`) kalmalı. Bu yüzden admin arayüzü, simülatöre **uzaktan kumanda** olur: simülatöre bir **kontrol HTTP sunucusu** eklenir, admin sayfası ona istek atar. **animaIOT API'sine simülatörle ilgili tek satır girmez** (temel garanti korunur); admin frontend doğrudan simülatör kontrol sunucusuyla konuşur.

**C.1 — Simülatör kontrol sunucusu (Node, `apps/simulator`):**
- Filo yaşam döngüsü mantığı `main.ts` `run` action'ından bir **`FleetManager`** sınıfına çıkarılır (`src/fleet-manager.ts`) — hem CLI `run` hem kontrol sunucusu aynı sınıfı kullanır (kod tekrarı yok). VirtualDevice örneklerini bellekte tutar.
- `provision` mantığı da `src/commands/provision.ts`'e çıkarılır (CLI + kontrol sunucusu paylaşır).
- Yeni komut `npm run sim -- serve [--port 3005]` → native `http` ile kontrol sunucusu (yeni bağımlılık yok), CORS admin dev origin'ine açık, **yalnızca localhost'a bind**, dev-only. Uçlar:
  - `GET  /sim/status` → çalışan cihazlar: `{deviceCode, scenario, running, lastTelemetryAt, firmwareVersion}`
  - `GET  /sim/devices` → `devices.json` içeriği
  - `POST /sim/provision` → `{prefix, batch, count, hw, partnerId?}` → `provision` mantığını çağırır, `devices.json` merge
  - `POST /sim/start` `{deviceCodes?}` → hepsini/seçileni `VirtualDevice.start()`
  - `POST /sim/stop` `{deviceCodes?}` → `VirtualDevice.stop()`
  - `POST /sim/scenario` `{deviceCode, scenario}` → `vd.setScenario()` (canlı; `devices.json` watch'a gerek kalmaz)
- Basit koruma: opsiyonel `X-Sim-Token` = `SIM_CONTROL_TOKEN` env (localhost + CORS allowlist zaten var; token ikincil kalkan).

**C.2 — Admin frontend: Cihaz Simülatörü sayfası:**
- **Sidebar** (`components/sidebar/NavMain.tsx`): yeni öğe `{ title: 'Cihaz Simülatörü', url: ROUTES.simulator, icon: FlaskConical }` — "Operasyon" grubuna (veya yeni "Gelistirme" grubu). `ROUTES.simulator = '/simulator'` (`routes/paths.ts`) + `AppRoutes.tsx`'e route.
- Yeni feature: `apps/admin/src/features/simulator/`
  - `containers/SimulatorContainer.tsx` — ana sayfa: durum banner'ı + Başlat/Durdur + cihaz tablosu
  - `components/ProvisionDialog.tsx` — form (prefix=HYO, batch, count, hw, partner seç) → `POST /sim/provision`
  - `components/SimDeviceTable.tsx` — cihaz listesi + satır bazında senaryo dropdown (`normal/fever/low-battery/cover-open/offline/ota-fail/flappy`) → `POST /sim/scenario`, canlı `running/lastTelemetryAt`
  - `services/simulatorControlService.ts` — kontrol sunucusuna fetch (`VITE_SIM_CONTROL_URL`, default `http://localhost:3005`)
  - `hooks/useSimulator.ts` — React Query, `/sim/status` 5 sn polling
- **Zarif düşüş:** kontrol sunucusu erişilemezse (serve çalışmıyor) net durum: *"Simülatör servisi çalışmıyor — `npm run sim -- serve` ile başlatın"* + komut kopyalanabilir.
- Not: bu sayfa **simülatör kontrol sunucusuna** gider, animaIOT API'sine değil. Admin paneli i18n'siz/TR sabit — hardcoded TR string tutarlı.
- UX: Sidebar öğesi bir **sayfa** açar (her sidebar öğesi gibi); provision ve cihaz aksiyonları o sayfadaki **dialog/kontrollerle** yapılır — "menüye ekle + görsel dialog'la işlem yap" ihtiyacını karşılar.

---

## Doğrulama Planı

1. **Tip kontrolü:** `apps/api`, `apps/admin` ve `apps/simulator`'da `npx tsc --noEmit` temiz.
2. **Pull API — happy path:** admin'den bir partnernın `apiKey`'ini al →
   `curl -H "x-api-key: ak_..." http://localhost:3000/api/v1/devices` → partnerya atalı cihazlar döner.
   `.../v1/devices/:id` → cihaz + gerçek telemetri; `.../v1/alarms` → aktif alarmlar.
3. **Pull API — güvenlik:** geçersiz/eksik `x-api-key` → 401; başka partnernın cihaz `:id`'si → 404 (scope sızmaz, çünkü `getDeviceDetail` `assignedToPartnerId` filtreler).
4. **Simülatör HYO:** `npm run sim -- provision` (bayraksız) → `devices.json`'da `HYO-A-0001...`; `--batch A26` → `HYO-A26-0001...`.
5. **Simülatör kontrol UI:** `npm run sim -- serve` başlat → admin'de **Cihaz Simülatörü** sayfasına gir → provision dialog'undan 5 cihaz üret → Başlat → admin Cihazlar listesinde online görünür → bir cihaza `fever` senaryosu ver → dashboard'da rampayı gör. `serve` kapalıyken sayfa "servis çalışmıyor" durumu gösterir.
6. **Uçtan uca prova (gerçek cihaz garantisi):** (UI'dan) provision → start → admin'de online → rollout → OTA indir/ack → profil değiştir → configHash değişince cihaz yeniden bootstrap → partnerya ata → hem webhook push (webhook-listen) hem `/v1/*` pull aynı veriyi gösterir. **API'de simülatöre özel tek satır yok** (kontrol sunucusu `apps/simulator`'da).

## Uygulama sırası

Gap A (API backend) → Gap B (simülatör provision/config) → Gap C (C.1 simülatör kontrol sunucusu, sonra C.2 admin UI). Gap A bağımsız; C, B'nin üstüne kurulur (aynı `provision`/`FleetManager` refaktörünü paylaşır). Bölüm 1 (rapor) referans dokümanı olarak kalır.

**Kritik dosyalar:**
- Gap A: `common/guards/jwt-auth.guard.ts` (ApiKeyGuard emsali), `modules/partners/partners.service.ts` (getDevices/getDeviceDetail — yeniden kullanılır), `modules/alarms/services/alarms.service.ts` (findForPartner), `modules/partners/partner.schema.ts` (apiKey).
- Gap B/C.1: `apps/simulator/src/main.ts` (provision + run → `FleetManager`/`commands/provision.ts` refaktörü), `apps/simulator/src/virtual-device.ts`, `apps/simulator/simulator.config.json`, yeni `apps/simulator/src/fleet-manager.ts` + `src/control-server.ts`.
- Gap C.2: `apps/admin/src/components/sidebar/NavMain.tsx`, `apps/admin/src/routes/{paths.ts,AppRoutes.tsx}`, yeni `apps/admin/src/features/simulator/**`.
