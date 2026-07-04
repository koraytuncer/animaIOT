# Simulator Feature (Admin)

## Amaç

Admin panelinden **cihaz simülatörünü** görsel olarak yönetmek: sanal cihaz üret (provision), filoyu başlat/durdur, cihaz bazında senaryo değiştir ve canlı durumu izle. CMD gerektirmez.

## Mimari

Bu sayfa **animaIOT API'sine değil**, ayrı çalışan **simülatör kontrol sunucusuna** (`apps/simulator serve`, default `http://localhost:3005`) bağlanır. Cihaz döngüleri (MQTT/telemetri/OTA) tarayıcıda çalışamayacağı için Node sürecinde kalır; bu sayfa ona uzaktan kumandadır.

Ön koşul: `npm run sim:serve` çalışıyor olmalı. Çalışmıyorsa sayfa "servis çalışmıyor" durumunu ve başlatma komutunu gösterir.

## Route

| Path | Container |
|------|-----------|
| `/simulator` | `SimulatorContainer` |

Sidebar: "Gelistirme → Cihaz Simulatoru" (`FlaskConical`)

## Klasör Yapısı

```
simulator/
├── containers/SimulatorContainer.tsx   # ana sayfa (durum + toolbar + tablo)
├── components/ProvisionDialog.tsx      # cihaz üretme formu (RHF + Zod)
├── components/SimDeviceTable.tsx       # cihaz listesi + senaryo dropdown
├── hooks/useSimulator.ts               # React Query (status 5sn polling + mutasyonlar)
└── services/simulatorControlService.ts # kontrol sunucusu fetch istemcisi
```

## Env

- `VITE_SIM_CONTROL_URL` — kontrol sunucusu adresi (default `http://localhost:3005`)
- `VITE_SIM_CONTROL_TOKEN` — opsiyonel, simülatördeki `SIM_CONTROL_TOKEN` ile eşleşir

## Notlar

- Admin paneli i18n'siz (TR sabit) — hardcoded TR string tutarlıdır.
- Sürecin tamamı için bkz. [Cihaz Yaşam Döngüsü Raporu](../../../../../.claude/plans/tamam-bir-plan-karala-m-gentle-umbrella.md) ve [apps/simulator](../../../../simulator/README.md).
