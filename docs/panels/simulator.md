# Cihaz Simülatörü — `apps/simulator`

Gerçek IoT tasma cihazları gelmeden sistemi uçtan uca test etmek için
**OTA yetenekli default firmware'in davranış modeli**. API'ye özel hiçbir şey kullanmaz —
yalnızca gerçek cihaz sözleşmesini konuşur: [device-gateway](../api/device-gateway.md) +
[ota](../api/ota.md) + MQTT. Simülatör kaldırılıp gerçek cihaz bağlandığında API'de tek satır değişmez.

## Cihaz kodu düzeni

`HYO-A26-0001` → `{prefix}-{batch}-{sıra}` (HYO = üretici partner, A26 = parti/lot, 0001 = sayaç).
Varsayılanlar `simulator.config.json`'dan gelir; CLI bayrağı verilirse o kazanır.

## Komutlar

```bash
# Toplu cihaz üret (admin login + POST /admin/devices/bulk + devices.json'a yaz)
npm run sim -- provision --prefix HYO --batch A26 --count 10 --hw STM32 [--partner <partnerId>]

# Filoyu ayağa kaldır (bootstrap → telemetri → OTA döngüsü)
npm run sim -- run --scenario normal --scale 10

# Kontrol sunucusu — admin panelindeki "Cihaz Simülatörü" sayfası buraya bağlanır
npm run sim:serve            # veya: npm run sim -- serve --port 3005

# Tek cihazın senaryosunu canlı değiştir
npm run sim -- scenario HYO-A26-0003 fever

# Partner webhook'unu lokalde dinle (HMAC doğrular)
npm run sim -- webhook-listen <whsec_...>
```

## Kimlik bilgileri ve durum dosyaları

- `apps/simulator/.env` — `API_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (CLI `provision` için **zorunlu**;
  kodda varsayılan parola yoktur). Admin panelinden tetiklenen provision mevcut oturum token'ını kullanır.
- `apps/simulator/devices.json` — üretilen cihazların `deviceSecret` değerlerini içerir,
  **git'e eklenmez** (`apps/simulator/.gitignore`). Biçim için `devices.example.json`.
- Sırlar ve webhook secret'ı loglanmaz.

## Cihaz sözleşmesi (simülatörün konuştuğu)

| Adım | İstek | Kimlik |
|------|-------|--------|
| Bootstrap | `POST /device-gateway/bootstrap` | gövde: `deviceCode`, `deviceSecret` |
| Telemetri (HTTP) | `POST /device-gateway/telemetry` | gövde |
| Telemetri (MQTT) | `telemetry/{deviceCode}` (QoS 1) | payload: `deviceCode`, `deviceSecret` |
| OTA kontrol | `POST /ota/check` | gövde |
| OTA indirme | `GET /ota/firmware/:id/download` | başlık: `x-device-code`, `x-device-secret` |
| OTA sonuç | `POST /ota/ack` (`success` boolean, zorunlu) | gövde |

İndirilen firmware'in SHA-256'sı `check` yanıtındaki `sha256` ile doğrulanır; uyuşmazsa cihaz
flash'lamaz ve hata ack'i yollar (gerçek cihaz davranışı).

## Senaryolar

`normal`, `fever`, `low-battery`, `cover-open`, `offline`, `ota-fail`, `flappy` —
her biri belirli bir alarm/durum yolunu tetikler ([alarms](../api/alarms.md),
[webhooks](../api/webhooks.md), [ota](../api/ota.md)).

## Kontrol sunucusu uçları (`serve`, yalnızca `127.0.0.1`, dev aracı)

Opsiyonel `X-Sim-Token` header'ı = `SIM_CONTROL_TOKEN`. CORS yalnızca yerel origin'lere
(`localhost` / `127.0.0.1`) izin verir; başka origin'den gelen istek `403` alır.

| Method | Path | Açıklama |
|--------|------|----------|
| GET | `/sim/status` | Çalışan cihazlar + senaryo + son telemetri |
| GET | `/sim/devices` | `devices.json` içeriği |
| POST | `/sim/provision` | `{prefix,batch,count,hw,partnerId?}` → cihaz üret |
| POST | `/sim/start` | `{deviceCodes?}` → başlat |
| POST | `/sim/stop` | `{deviceCodes?}` → durdur |
| POST | `/sim/scenario` | `{deviceCode,scenario}` → canlı senaryo değişimi |

## Mimari

| Dosya | Rol |
|-------|-----|
| `commands/provision.ts` | Provision mantığı (CLI + kontrol sunucusu paylaşır) |
| `fleet-manager.ts` | Filo yaşam döngüsü (CLI `run` + kontrol sunucusu paylaşır) |
| `control-server.ts` | Native HTTP kontrol sunucusu (admin `/simulator` sayfası bağlanır) |
| `virtual-device.ts` | Tek sanal cihaz — bootstrap / telemetri / OTA döngüsü. `stop()` bekleyen bootstrap yeniden denemesini ve OTA akışını da durdurur (nesil sayacı) |
| `transports/mqtt.ts` | MQTT yayını (`telemetry/{deviceCode}`, payload'da cihaz kimliği) |
| `webhook-listener.ts` | HMAC doğrulayan yerel webhook dinleyicisi (sabit zamanlı karşılaştırma) |
| `config.ts` | `simulator.config.json` yükleyici |
