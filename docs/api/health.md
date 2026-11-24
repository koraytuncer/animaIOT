# Health Modülü — `/health`

> Kod: `apps/api/src/modules/health/`

Servis sağlık uçları (deploy/monitoring için). `@nestjs/terminus` tabanlı.

## Endpoint'ler

| Method | Path | Auth | Açıklama |
|--------|------|------|----------|
| GET | `/health` | Public | Liveness — süreç ayakta mı |
| GET | `/health/ready` | Public | Readiness — MongoDB ping ve firmware depolama yazılabilirliği (biri başarısızsa 503). MQTT bağlantı durumu `mqtt.connected` alanında yalnızca bilgi olarak döner; broker kopukken HTTP ingest çalıştığı için 503 üretmez |
| GET | `/health/info` | Admin | Sürüm/uptime/ortam bilgisi (keşif amaçlı kullanılabildiği için public değil) |

Ayrıca kökte `GET /api` (`AppController`) basit bir public karşılama ucu vardır.
