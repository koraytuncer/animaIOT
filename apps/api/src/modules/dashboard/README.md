# Dashboard Modülü

## Amaç

Web uygulaması ana sayfası için **özet istatistikler**: çiftlik, hayvan, cihaz sayıları ve son telemetri özeti.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Farms](../farms/README.md) | Çiftlik sayısı |
| [Animals](../animals/README.md) | Hayvan sayısı |
| [Devices](../devices/README.md) | Cihaz sayısı |
| [Telemetry](../telemetry/README.md) | Son okumalar |

## Akış

```mermaid
flowchart LR
  JWT[JWT kullanıcı] --> DS[DashboardService]
  DS --> F[farms count]
  DS --> A[animals count]
  DS --> D[devices count]
  DS --> T[recent telemetry]
```

## Endpoint'ler

JWT zorunlu.

| Method | Path | Açıklama |
|--------|------|----------|
| `GET` | `/api/dashboard/summary` | Genel özet |
| `GET` | `/api/dashboard/summary?farmId=` | Tek çiftlik özeti |

### GET `/api/dashboard/summary`

**Query:** `farmId` (opsiyonel) — verilirse yalnızca o çiftliğe ait metrikler.

**Response `data` (tipik):**

```json
{
  "farmCount": 2,
  "animalCount": 45,
  "deviceCount": 12,
  "activeAssignments": 10,
  "recentTelemetry": []
}
```

## İş Kuralları

- Tüm sorgular JWT'deki `userId` ile filtrelenir.
- `farmId` verildiğinde çiftlik sahipliği doğrulanır.
