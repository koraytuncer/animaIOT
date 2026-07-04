# Assignments Modülü

## Amaç

**Cihaz ↔ hayvan** eşleştirmesi: bir IoT cihazının belirli bir hayvana takılması ve kaldırılması. Telemetri bu ilişki üzerinden hayvana bağlanır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Animals](../animals/README.md) | `animalId` |
| [Devices](../devices/README.md) | `deviceId` |
| [Partners](../partners/README.md) | Partner cihaz detayında aktif assignment |
| [Telemetry](../telemetry/README.md) | `deviceCode` → assignment → `animalId` |

## Veri Modeli

**Assignment** — `animalId`, `deviceId`, `assignedAt`, `unassignedAt?`, `active` (boolean veya türetilmiş)

## Akış

```mermaid
sequenceDiagram
  participant U as Kullanıcı
  participant AC as AssignmentsController
  participant T as TelemetryService

  U->>AC: POST /assignments
  Note over AC: Aynı cihazda aktif assignment kapatılır
  AC-->>U: yeni assignment

  Note over T: MQTT mesajı gelir
  T->>T: deviceCode → aktif assignment → animalId
```

## Endpoint'ler

JWT zorunlu.

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/assignments?animalId=` | Hayvana ait atamalar |
| `GET` | `/api/assignments/active` | Kullanıcının aktif atamaları |
| `GET` | `/api/assignments/:id` | Tek atama |
| `POST` | `/api/assignments` | Yeni atama |
| `PUT` | `/api/assignments/:id/end` | Atamayı sonlandır |

### POST `/api/assignments` — `CreateAssignmentDto`

```json
{
  "animalId": "ObjectId",
  "deviceId": "ObjectId"
}
```

## İş Kuralları

- Hayvan ve cihaz aynı kullanıcının çiftliğinde olmalı.
- Bir cihazda tek aktif assignment; yeni atama öncekini sonlandırır.
- `PUT :id/end` ile sonlandırma telemetri geçmişini silmez.
- **Transaction:** Yeni atama oluşturulurken önceki aktif assignment kapatma + yeni kayıt `runInTransaction()` ile atomik yapılır (`transaction.helper.ts`).
