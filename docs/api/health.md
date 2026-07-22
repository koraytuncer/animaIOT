# Health Modülü — `/health`

> Kod: `apps/api/src/modules/health/`

Servis sağlık uçları (deploy/monitoring için). `@nestjs/terminus` tabanlı.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/health` | Public | Liveness — süreç ayakta mı |
| GET | `/health/ready` | Public | Readiness — bağımlılık kontrolleri (MongoDB vb.) |
| GET | `/health/info` | Public | Sürüm/build bilgisi |

Ayrıca kökte `GET /api` (`AppController`) basit bir public karşılama ucu vardır.
