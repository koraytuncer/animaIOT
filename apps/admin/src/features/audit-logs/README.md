# Audit Logs Feature

## Amaç

Admin işlemlerinin **denetim kayıtlarını** salt okunur tabloda göstermek (kim, ne zaman, hangi aksiyon).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [API Admin — Audit](../../../../api/src/modules/admin/README.md#denetim-logları) | `GET /admin/audit-logs` |
| Tüm admin feature'ları | İşlemler `AdminAuditService` ile loglanır |

## Route

| Path | Container |
|------|-----------|
| `/audit-logs` | `AuditLogsContainer` |

## Klasör Yapısı

```
audit-logs/
├── containers/AuditLogsContainer.tsx
├── components/AuditLogColumns.tsx
├── hooks/useAuditLogs.ts
├── services/auditLogsService.ts
└── types/auditLogTypes.ts
```

## Akış

```mermaid
flowchart LR
  Admin[Admin işlemi] --> API[Backend audit write]
  AL[AuditLogsContainer] --> GET[GET /admin/audit-logs]
  GET --> DT[DataTable]
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint | Query |
|---------------|------|----------|-------|
| `getAll` | `GET` | `/api/admin/audit-logs` | `action`, `adminUserId`, `from`, `to` |

## Ana Bileşenler

- **AuditLogsContainer** — basit liste (filtre UI genişletilebilir)
- **AuditLogColumns** — aksiyon, kullanıcı, zaman damgası

## İş Kuralları

- Salt okunur; silme/düzenleme yok.
- Filtre parametreleri `AuditLogFilters` tipinde service'e geçilir.
