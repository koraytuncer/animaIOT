# Assignments Modülü — `/assignments`

> Kod: `apps/api/src/modules/assignments/` · Şema: `assignments` ([database-schema.md](../database-schema.md))

Cihaz ↔ hayvan eşleştirme geçmişi. İki sahiplik hiyerarşisinin kesişim noktası:
bir cihaz bir hayvana yalnızca Assignment kaydıyla bağlanır (`startDate`/`endDate`).

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/assignments?animalId=` | JWT | Hayvanın atama geçmişi |
| GET | `/assignments/active` | JWT | Kullanıcının aktif atamaları |
| GET | `/assignments/:id` | JWT | Atama detayı |
| POST | `/assignments` | JWT | Yeni atama açar (**transaction**) |
| PUT | `/assignments/:id/end` | JWT | Aktif atamayı bitirir (`endDate` yazar) |

## İş kuralları

- Bir cihazın/hayvanın aynı anda **tek aktif ataması** olabilir; oluşturma transaction ile çakışmaya karşı korunur.
- Atama aktifken gelen telemetri `animalId`/`farmId` ile zenginleştirilir ([telemetry](telemetry.md)).
- Atama bitince telemetri yalnızca cihaza bağlı kalır; geçmiş kayıtlar değişmez.
