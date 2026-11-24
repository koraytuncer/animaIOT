# Dashboard Modülü — `/dashboard`

> Kod: `apps/api/src/modules/dashboard/`

Panellerin ana sayfa özet istatistikleri. Kendi koleksiyonu yoktur — diğer modüllerin
verilerini (farm, animal, device, telemetry, alarm) toplar.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/dashboard/summary?farmId=` | JWT | Oturum sahibinin kapsamına göre özet: sayılar (çiftlik/hayvan/cihaz), son telemetri, aktif alarm özetleri |

## Notlar

- Yanıt içeriği hesap tipine göre şekillenir (bireysel kullanıcı kendi çiftlikleri; sorgu parametreleriyle filtrelenebilir).
- Admin panelinin dashboard'u kendi admin uçlarını (`/admin/*` listeleri) tüketir.

- `farmId` verildiğinde çiftliğin oturum sahibine ait olduğu doğrulanır (değilse `404`); geçersiz id `400`.
- Sayımlar soft-delete edilmiş hayvan ve cihazları içermez.
