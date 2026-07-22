# Dashboard Modülü — `/dashboard`

> Kod: `apps/api/src/modules/dashboard/`

Panellerin ana sayfa özet istatistikleri. Kendi koleksiyonu yoktur — diğer modüllerin
verilerini (farm, animal, device, telemetry, alarm) toplar.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/dashboard/summary` | JWT | Oturum sahibinin kapsamına göre özet: sayılar (çiftlik/hayvan/cihaz), son telemetri, aktif alarm özetleri |

## Notlar

- Yanıt içeriği hesap tipine göre şekillenir (bireysel kullanıcı kendi çiftlikleri; sorgu parametreleriyle filtrelenebilir).
- Admin panelinin dashboard'u kendi admin uçlarını (`/admin/*` listeleri) tüketir.
