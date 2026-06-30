# OTA Feature

## Amaç

OTA dağıtım sihirbazı ve rollout izleme ekranları. Bu feature kendi veri katmanına (hooks/services/types) **sahip değil** — tüm veri çekme/mutasyon `@/features/firmware/*` üzerinden yapılır (`useFirmwareList`, `useRolloutList`, `useCreateRollout`, `useCancelRollout`, vb.). `RolloutWizard` da `firmware/schemas/firmwareSchema.ts`'deki `firmwareRolloutSchema`'yı kullanır.

Bu bilinçli bir mimari karardır: `ota` feature'ı firmware modülünün **rollout/dağıtım sunum katmanı**dır, ayrı bir backend kaynağı değildir (API tarafında da `OtaModule` cihaz tarafı polling/ack endpoint'lerini, admin rollout CRUD'u ise `FirmwareModule` altında yaşar).

## Klasör Yapısı

```
ota/
├── containers/OtaContainer.tsx        # rollout listesi + yeni dağıtım
├── containers/OtaDetailContainer.tsx  # rollout detayı, cihaz güncelleme kayıtları
└── components/RolloutWizard.tsx       # 4 adımlı dağıtım sihirbazı (firmware/schemas kullanır)
```

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Firmware](../firmware/README.md) | Tüm veri katmanı (hooks/services/schemas/types) buradan gelir |

## Durum gösterimi

Rollout/güncelleme durumu `@/features/firmware/components/FirmwareStatusBadge` ile gösterilir — `ota` feature'ında ayrı bir badge bileşeni yoktur (önceki `RolloutStatusBadge` aynı enum için tekrar implementasyondu, kaldırıldı).
