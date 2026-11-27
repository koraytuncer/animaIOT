# Cihaz Simülatörü (`apps/simulator`) + Cihaz Sözleşmesi Tamamlama Planı

## Bağlam

Gerçek IoT tasma cihazları gelmeden önce sistemin uçtan uca test edilmesi gerekiyor: bootstrap, telemetri kaydı, alarm tetikleme, partner webhook'u, dashboard canlı güncelleme, config/OTA senkronizasyonu. Monorepo'ya `apps/simulator` eklenecek — gerçek firmware gibi davranan bir filo simülatörü.

**Kritik kısıt:** Simülatör kaldırılıp gerçek cihaz bağlandığında sistem aynen çalışmalı. Bu yüzden simülatör API'ye özel hiçbir şey kullanmaz; API'de eksik olan **gerçek cihaz sözleşmesi** tamamlanır, simülatör sadece o sözleşmeyi konuşur.

### Sistem analizi — mevcut durum (doğrulanmış)

**Var olanlar (simülatör bunları aynen kullanır):**
- Cihaz admin'den yaratılır: `POST /api/admin/devices` ve `/bulk` (deviceCode `SIM-A-0001` formatı, `deviceSecret` = `ds_`+48hex otomatik üretilir ve response'ta döner)
- OTA: `POST /api/ota/check` (heartbeat + güncelleme sorgusu, secret body'de), `GET /api/ota/firmware/:id/download`, `POST /api/ota/ack` (başarı/hata, MAX_OTA_ATTEMPTS=3)
- MQTT telemetri: topic `telemetry/{deviceCode}`, `RawTelemetryDto` şekli, `Telemetry` koleksiyonuna kalıcı yazılıyor
- Admin login: `POST /api/auth/login` → `{access_token, ...}` (provision için)
- ConfigProfile sistemi: assign (canlı bağ) / snapshot modları, OTA check'te policy override zaten çalışıyor

**Eksikler (kullanıcının test hedeflerini blokluyor — bu planda kapatılır):**
1. Bootstrap/config endpoint'i YOK — cihaz config'ini hiçbir zaman çekemiyor
2. HTTP telemetri ingest YOK (sadece MQTT; oysa device.protocol default `http`)
3. Alarm değerlendirme YOK — alarm-rules modülü sadece config saklıyor; eşik alanları (humidity) gerçek metriklerle uyuşmuyor
4. Webhook gönderici YOK — partner webhookUrl/webhookSecret alanları var ama HTTP dispatch + HMAC imzalama kodu hiç yok
5. Dashboard'lar MOCK veri gösteriyor (`common/mock-telemetry.ts` + animals.service inline mock) — gerçek Telemetry koleksiyonu okunmuyor; canlı güncelleme de yok (refetchInterval hiçbir yerde kullanılmamış)
6. Cihazı offline işaretleyen sunucu tarafı mekanizma YOK (status sadece ingest'te online olur)

## Tasarım kararları

| Karar | Seçim | Gerekçe |
|---|---|---|
| Cihaz auth | Secret body/query'de (mevcut OTA deseni) + paylaşılan `DeviceAuthService` | Firmware sözleşmesi değişmez; `isDeviceSecretValid` tek yerden |
| Yeni modül | `apps/api/src/modules/device-gateway/` (bootstrap + HTTP telemetri) | Cihaz sözleşmesi tek yerde; `ota` modülü emsali |
| Config sync | Ayrı bootstrap endpoint'i + OTA check yanıtına `configHash` alanı | Cihaz OTA poll'unda config değişimini ucuza öğrenir, ikinci poll döngüsü gerekmez |
| Alarm hook noktası | `TelemetryService.save` (`saveFromMqtt` rename) | MQTT + HTTP tek boğaz noktası |
| Webhook HTTP | Native `fetch` (Node 24) + HMAC-SHA256 `x-animaiot-signature` | Yeni bağımlılık yok; WebhookDelivery şeması hazır |
| Canlı dashboard | React Query `refetchInterval: 10_000` | En basit; SSE ileriye not |
| Offline tespiti | `DeviceStatusMonitorService` — 60sn'de bir `lastSeenAt > max(2×intervalSec, 120sn)` kontrolü | `@nestjs/schedule` bağımlılığı gerekmez |
| Simülatör runtime | Saf TS + `tsx` + `commander` + `mqtt` paketi; Nest yok | Hafif; api'nin kullandığı mqtt paketiyle aynı |
| Alarm eşik modeli | humidity kaldır → `bodyTemperatureMin/Max, heartRateMin/Max, batteryMin, coverOpenAlert` | Humidity'nin telemetri kaynağı yok; gerçek metriklerle hizala |
| Alarm dedup | Aynı `(deviceId, type)` için aktif alarm varsa yenisini açma; aralığa dönünce resolve | Durumsuz, basit |

---

## Faz A — Cihaz sözleşmesi tamamlama (API)

**Yeni modül `apps/api/src/modules/device-gateway/`:**
- `POST /api/device-gateway/bootstrap` — `{deviceCode, deviceSecret, firmwareVersion?, hardwareType?, bootloaderVersion?}`. Yanlış secret → 401 (`MESSAGES.devices.error.invalidCredentials`, yeni key). Yan etki: lastSeenAt/status/firmware alanları sync (ota.service'teki `syncDeviceTelemetry` deseni `DeviceAuthService`'e taşınır). Yanıt: efektif runtime config `{intervalSec, protocol, targetType, targetEndpoint, mqtt (şifre dahil — kanal zaten secret-korumalı), lora, timeoutSec, retry, payload, updatePolicy, updateChannel, configHash}`. configSource='profile' ise profil alanları (mevcut `profileToRuntime` — `devices/services/device-config.service.ts:127` — paylaşılan util'e taşınır).
- `POST /api/device-gateway/telemetry` — `RawTelemetryDto` + `deviceSecret`. 401 kontrolü, sonra `updateLastSeen` + `telemetryService.save`. Yanıt `{ok:true, configHash}`.
- `configHash` = runtime config'in deterministik JSON'unun sha256 ilk 16 hex karakteri.

**Diğer API değişiklikleri:**
- `devices/services/device-auth.service.ts` (yeni): `authenticate()` (401 fırlatır) + `tryAuthenticate()` (OTA'nın sessiz-false semantiği için); DevicesModule'den export
- `ota/ota.service.ts`: yanıtlara `configHash` eklenir; profil-override bloğu paylaşılan helper'a taşınır
- `telemetry.service.ts`: `saveFromMqtt` → `save` rename (tek çağrı yeri `mqtt-consumer.service.ts` güncellenir); `TelemetryModule` `TelemetryService`'i export eder
- `devices/services/device-status-monitor.service.ts` (yeni): offline işaretleme interval'ı. Env: `DEVICE_OFFLINE_CHECK_INTERVAL_MS=60000`, `DEVICE_OFFLINE_GRACE_SEC=120`
- `RawTelemetryDto` + `Telemetry.metrics`'e opsiyonel `signalStrength?: number` (dBm) eklenir (gerçek tasmalar RSSI raporlar; eski payload geçerli kalır)

**Test:** curl ile bootstrap → config JSON; curl telemetri → `telemetries` koleksiyonunda satır; admin'de profil değiştir → sonraki OTA check'te configHash değişir.

## Faz B — Dashboard'lar gerçek telemetri okur

- `TelemetryService`'e `getLatestByDevice(deviceId)` + `getHistoryByDevice(deviceId, hours)` eklenir (partner cihazı görür, assignment penceresi gerekmez)
- `partners.service.ts getDeviceDetail` (satır ~117): mock yerine gerçek veri; alan eşleme `bloodOxygen←bloodOxygenLevel, activity←animalActivity, rumination←ruminationActivity, signalStrength←metrics.signalStrength ?? null`. Veri yoksa `telemetry: null, history: []`
- `animals.service.ts getDetail/getHistory`: inline mock'lar yerine mevcut `TelemetryService.getLatest/getHistory` (zaten assignment-scoped)
- `apps/api/src/common/mock-telemetry.ts` SİLİNİR (iki çağrı yeri de gidince)
- Frontend: `usePartnerDeviceDetail`, `usePartnerDevices`, animal detail/history hook'larına `refetchInterval: 10_000`; partner cihaz detayında "veri bekleniyor" boş durumu (`partnerDeviceTypes.ts`'ten `stepCount` çıkar, `signalStrength` nullable; `PartnerTelemetryGrid/Chart` uyarlanır; yeni i18n key'leri 5 web diline)

**Test:** tek curl telemetri POST → partner cihaz detayı 10 sn içinde gerçek değeri gösterir.

## Faz C — Alarm pipeline'ı

- `packages/types/src/enums.ts`: `AlarmType` (`high_temperature, low_temperature, high_heart_rate, low_heart_rate, low_battery, cover_open`), `AlarmStatus` (`active, resolved`)
- Eşik remap: `alarm-rule.constants.ts` yeni alanlar + default'lar (mock-telemetry'deki sağlıklı aralıklardan: 37.0–39.7°C, 48–100 bpm, batteryMin 15, coverOpenAlert true). Migration `20260702120000-remap-alarm-thresholds.ts` (`migrations/registry.ts`'e eklenir): batteryMin taşınır, humidity $unset, yeniler default. Admin panel alarm-rules formu güncellenir
- Yeni modül `apps/api/src/modules/alarms/`:
  - `alarm.schema.ts`: `{deviceId, farmId?, partnerId?, animalId?, type, metric, value, threshold, status, resolvedAt?}`, index `{deviceId, type, status}`
  - `alarm-evaluation.service.ts`: `TelemetryService.save` içinden çağrılır; efektif kural (device→farm→system fallback), dedup + auto-resolve; webhook dispatcher'a direkt servis çağrısı
  - Liste endpoint'leri: `GET /api/admin/alarms`, `GET /api/partners/alarms` (partnerId scoped), `GET /api/alarms?farmId=` — minimal
- i18n: `MESSAGES.alarms.*` + 6 backend dilinde `alarms.json`

**Test:** `fever` senaryosu → alarm satırı oluşur; ikinci ateşli okuma duplike ETMEZ; normale dönünce resolve.

## Faz D — Webhook dispatcher

- `webhooks/services/webhook-dispatcher.service.ts` (yeni):
  - `dispatchToPartner(partnerId, event, payload)`: partner.webhookUrl yoksa sessiz geç; body `{event, timestamp, data}`; header'lar `x-animaiot-event`, `x-animaiot-signature: sha256=<hmac-sha256(webhookSecret, rawBody)>`
  - Mevcut `WebhooksService.test()` gerçek POST atacak şekilde yeniden yazılır (şu an sadece pending satır ekliyor)
  - Her deneme `WebhookDelivery` satırı (şemada `webhookId` optional yapılır + `partnerId?` eklenir — additive, migration gerekmez)
  - Native fetch, 10sn timeout, 1 retry (30sn sonra); telemetri yoluna asla hata fırlatmaz. Env: `WEBHOOK_TIMEOUT_MS`, `WEBHOOK_RETRY_DELAY_MS`
- Çağrı noktaları: alarm created/resolved (Faz C) + `device.online`/`device.offline` geçişleri (status monitor + updateLastSeen)

**Test:** simülatörün `webhook-listen` komutu ile lokal dinleyici → fever tetikle → imzalı POST gelir, HMAC `whsec_` secret ile doğrulanır; WebhookDelivery kaydı düşer.

## Faz E — `apps/simulator` uygulaması

**Workspace:** `apps/simulator/package.json` (name `simulator`, private). Deps: `commander`, `mqtt`; devDeps: `tsx`, `typescript`, `@types/node`. Scripts: `dev: tsx src/main.ts`, `build: tsc`. Root package.json'a `"sim": "npm run dev --workspace=apps/simulator --"`.

```
apps/simulator/
  .env.example              → API_URL=http://localhost:3000/api, ADMIN_EMAIL, ADMIN_PASSWORD, TIME_SCALE=1
  simulator.config.json     → filo default'ları (count, prefix, batchCode, scenario, hardwareType)
  src/main.ts               → commander: provision | run | scenario | webhook-listen
  src/api-client.ts         → fetch wrapper ({success,message,data} zarfını açar; provision için admin login)
  src/state.ts              → devices.json ([{deviceCode, deviceSecret, hardwareType, firmwareVersion}])
  src/virtual-device.ts     → cihaz sınıfı (yaşam döngüsü)
  src/telemetry-model.ts    → senaryoya göre metrik üretimi (drift + gauss gürültüsü)
  src/scenarios.ts          → senaryo durum makineleri
  src/transports/http.ts    → POST /device-gateway/telemetry
  src/transports/mqtt.ts    → telemetry/{deviceCode} publish (broker bilgisi bootstrap config'inden)
  src/ota.ts                → check → download → sha256 doğrula → flash gecikmesi → ack → "reboot"
  src/webhook-listener.ts   → HMAC doğrulayan mini HTTP server (Faz D test yardımcısı)
  src/logger.ts             → [SIM-A-0003] önekli loglar
```

**Sanal cihaz yaşam döngüsü (birebir gerçek sözleşme):**
1. Boot → `POST /device-gateway/bootstrap` (firmwareVersion default `1.0.0`)
2. Config uygula → telemetri döngüsü `intervalSec / TIME_SCALE` sn'de bir, transport `targetType`'a göre (http/mqtt)
3. Payload tam `RawTelemetryDto`: sahte IP, wifiVersion `802.11n`, ssid, ISO timestamp, gerçekçi metrikler (pil ~%0.5/saat düşer, signalStrength -55..-90)
4. OTA döngüsü: check → `update:true` ise indir, sha256 doğrula, 5sn flash simülasyonu, ack, kendi firmwareVersion'ını güncelle, yeniden bootstrap
5. Her yanıttaki `configHash` mevcut hash'le karşılaştırılır; fark → yeniden bootstrap ("agent sync")

**Senaryolar** (cihaz başına, çalışırken `scenario` komutuyla değiştirilebilir — komut dosyası izleme ile, REST portu yok): `normal`, `fever` (5 tick'te 40.5°C'ye rampa), `low-battery` (<15'e hızlı düşüş), `cover-open`, `offline` (göndermeyi durdur), `ota-fail` (ack success=false → 3 denemede failed), `flappy` (rastgele sessizlikler).

**Provision:** `npm run sim -- provision --count 10 --prefix SIM --batch A [--partner <id>]` → admin login → bulk create → response'taki deviceSecret'larla `devices.json` yazılır. Partner/çiftlik/hayvan ataması admin panelinden yapılır — simülatör provision sonrası yalnızca cihaz endpoint'lerini kullanır.

---

## i18n / Migration / Env özeti

- **Backend i18n (6 dil: tr,en,az,es,ru,de):** `devices.error.invalidCredentials`, `MESSAGES.alarms.*` (yeni `alarms.json` namespace)
- **Frontend i18n (5 dil):** partner cihaz detayı boş durum, alarm etiketleri; admin panel tr
- **Migration:** `20260702120000-remap-alarm-thresholds.ts` → `registry.ts`
- **Yeni env (apps/api/.env + .env.example):** `DEVICE_OFFLINE_CHECK_INTERVAL_MS`, `DEVICE_OFFLINE_GRACE_SEC`, `WEBHOOK_TIMEOUT_MS`, `WEBHOOK_RETRY_DELAY_MS`
- **Cihaz sözleşmesi dokümanı:** `apps/api/src/modules/device-gateway/README.md` — gerçek firmware için spec (modül README konvansiyonu mevcut)

## Doğrulama — kullanıcının 6 test hedefi

1. **Bootstrap:** provision + run → admin cihaz listesinde offline→online; profil değişikliği → cihaz yeni intervalSec ile gönderir
2. **Telemetri kaydı:** `telemetries` koleksiyonu büyür; partner cihaz detayı + hayvan detayı gerçek değerleri gösterir (mock dosyası silindiği için sahte veri sızamaz)
3. **Alarm:** `fever` → aktif alarm; duplike yok; `normal` → resolved; `low-battery` → batteryMin alarmı
4. **Partner webhook:** `webhook-listen` + partner webhookUrl → imzalı POST, HMAC doğrulanır, delivery kaydı düşer; `offline` senaryosu → `device.offline` eventi
5. **Dashboard canlı:** 10sn polling ile fever rampası sayfa yenilenmeden görünür; offline cihaz ~2 dk'da grileşir
6. **Config/OTA sync:** assign vs snapshot modu farkı davranışta görünür; rollout → indir/doğrula/ack; `ota-fail` → 3 denemede failed (admin firmware sayfasında)
7. **Gerçek cihaz garantisi:** API'de simülatöre özel tek satır kod yok — simülatör yalnızca `@Public` cihaz endpoint'leri + MQTT kullanır. `npx tsc --noEmit` api+web temiz.

## Uygulama sırası

A → B → C → D → E; her faz kendi başına curl/simülatörle test edilebilir. E'nin iskeleti (provision + normal senaryo HTTP) A biter bitmez başlayabilir.

**Kritik dosyalar:** `devices/services/device-config.service.ts` (profileToRuntime), `ota/ota.service.ts`, `telemetry/telemetry.service.ts`, `partners/partners.service.ts`, `packages/types/src/enums.ts`
