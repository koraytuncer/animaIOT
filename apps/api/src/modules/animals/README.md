# Animals Modülü

## Amaç

Çiftlikteki **hayvan** kayıtlarının yönetimi: küpe no, tür/ırk, geçmiş ve cihaz atama öncesi hayvan seçimi.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | Her hayvan bir `farmId`'ye bağlı |
| [Assignments](../assignments/README.md) | Hayvana cihaz takma |
| [Telemetry](../telemetry/README.md) | Atanmış cihaz üzerinden telemetri |
| [Dashboard](../dashboard/README.md) | Hayvan sayıları özette |

## Veri Modeli

**Animal** — `earTag` (unique), `name?`, `farmId`, `typeId`, `breedId`, `gender`, `birthDate?`, `status`

**AnimalType** — seed verisi; taksonomi endpoint'i

## Akış

```mermaid
sequenceDiagram
  participant U as Kullanıcı
  participant A as AnimalsController
  participant AS as Assignments

  U->>A: GET /animals/check-ear-tag
  U->>A: POST /animals
  U->>AS: POST /assignments (animalId + deviceId)
```

## Endpoint'ler

JWT zorunlu.

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/animals/taxonomy` | Tür/ırk ağacı |
| `GET` | `/api/animals/check-ear-tag?earTag=&excludeId=` | Küpe müsaitlik |
| `GET` | `/api/animals?farmId=` | Liste (opsiyonel filtre) |
| `GET` | `/api/animals/:id` | Detay |
| `GET` | `/api/animals/:id/detail` | Genişletilmiş detay |
| `GET` | `/api/animals/:id/history?from=&to=` | Telemetri/geçmiş |
| `POST` | `/api/animals` | Oluştur |
| `PUT` | `/api/animals/:id` | Güncelle |
| `DELETE` | `/api/animals/:id` | Sil |

### POST `/api/animals` — `CreateAnimalDto`

`farmId`, `earTag`, `typeId`, `breedId`, `gender`, `name?`, `birthDate?`

### GET `/api/animals/:id/history`

Tarih aralığında telemetri/olay özeti ([Telemetry](../telemetry/README.md) ile entegre).

## İş Kuralları

- `earTag` sistem genelinde benzersiz (migration ile enforce).
- Hayvan yalnızca sahibi kullanıcının çiftliğinde oluşturulabilir.
