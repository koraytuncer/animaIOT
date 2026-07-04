# Cihaz Simülatörü (`apps/simulator`)

Gerçek IoT tasma cihazları gelmeden önce sistemi uçtan uca test etmek için **OTA-yetenekli default firmware'in davranış modeli**. API'ye özel hiçbir şey kullanmaz; yalnızca gerçek cihaz sözleşmesini (`device-gateway` + `ota`) ve MQTT'yi konuşur — simülatör kaldırılıp gerçek cihaz bağlanınca API'de tek satır değişmez.

## Cihaz kodu düzeni

`HYO-A26-0001` → `{prefix}-{batch}-{sıra}`: **HYO** = partnermız (üretici), **A26** = parti/lot, **0001** = 4 haneli sayaç. Varsayılanlar `simulator.config.json`'dan gelir (`provision` bunu okur; CLI bayrağı verilirse o kazanır).

## Komutlar

```bash
# Toplu cihaz üret (admin login + bulk create + devices.json'a yaz)
npm run sim -- provision --prefix HYO --batch A26 --count 10 --hw STM32 [--partner <partnerId>]
# (bayraksız çalışınca simulator.config.json varsayılanları kullanılır)

# Filoyu ayağa kaldır (bootstrap → telemetri → OTA döngüsü)
npm run sim -- run --scenario normal --scale 10

# Kontrol sunucusu — admin panelindeki "Cihaz Simülatörü" sayfası buraya bağlanır
npm run sim:serve            # veya: npm run sim -- serve --port 3005

# Tek cihazın senaryosunu değiştir (CLI)
npm run sim -- scenario HYO-A26-0003 fever

# Partner webhook'unu lokalde dinle (HMAC doğrular)
npm run sim -- webhook-listen <whsec_...>
```

## Senaryolar

`normal`, `fever`, `low-battery`, `cover-open`, `offline`, `ota-fail`, `flappy`.

## Kontrol sunucusu (`serve`) uçları

Admin paneli aşağıdaki uçları kullanır (yalnızca `127.0.0.1`, dev aracı; opsiyonel `X-Sim-Token` = `SIM_CONTROL_TOKEN`):

| Method | Path | Açıklama |
|--------|------|----------|
| GET | `/sim/status` | Çalışan cihazlar + senaryo + son telemetri |
| GET | `/sim/devices` | `devices.json` içeriği |
| POST | `/sim/provision` | `{prefix,batch,count,hw,partnerId?}` → cihaz üret |
| POST | `/sim/start` | `{deviceCodes?}` → başlat |
| POST | `/sim/stop` | `{deviceCodes?}` → durdur |
| POST | `/sim/scenario` | `{deviceCode,scenario}` → canlı senaryo |

## Mimari

- `commands/provision.ts` — provision mantığı (CLI + kontrol sunucusu paylaşır)
- `fleet-manager.ts` — filo yaşam döngüsü (CLI `run` + kontrol sunucusu paylaşır)
- `control-server.ts` — native HTTP kontrol sunucusu (admin panelinin bağlandığı)
- `virtual-device.ts` — tek sanal cihaz (bootstrap/telemetri/OTA)
- `config.ts` — `simulator.config.json` yükleyici
