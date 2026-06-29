# Admin Users Feature

## Amaç

**Ekip & yetkiler**: admin paneline erişebilen kullanıcıları oluşturma, düzenleme, silme. Rol bazlı yetkilendirme (`AdminRole`).

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Auth](../auth/README.md) | Oluşturulan kullanıcı `POST /auth/login` ile giriş yapar |
| [API Admin — Kullanıcılar](../../../../api/src/modules/admin/README.md#admin-kullanıcıları-ekip) | `/admin/users` |

## Route

| Path | Container |
|------|-----------|
| `/admin-users` | `AdminUsersContainer` |

**Not:** `adminUserDetail` path tanımlı ancak detay route `AppRoutes`'ta yok — liste + sheet pattern kullanılıyor.

## Klasör Yapısı

```
admin-users/
├── containers/AdminUsersContainer.tsx
├── components/
│   ├── AdminUserColumns.tsx, AdminUserFormSheet.tsx
│   └── AdminUserRoleBadge.tsx
├── hooks/useAdminUsers.ts
├── services/adminUsersService.ts
├── schemas/adminUserSchema.ts   # create vs edit (şifre opsiyonel)
└── types/adminUserTypes.ts
```

## Akış

```mermaid
sequenceDiagram
  participant C as AdminUsersContainer
  participant S as AdminUserFormSheet
  participant API as adminUsersService

  C->>S: Yeni kullanıcı
  S->>API: POST /admin/users (password zorunlu)
  C->>S: Düzenle (key remount)
  S->>API: PUT /admin/users/:id (password opsiyonel)
```

## API Eşlemesi

| Servis metodu | HTTP | Endpoint |
|---------------|------|----------|
| `getAll` | `GET` | `/api/admin/users` |
| `getById` | `GET` | `/api/admin/users/:id` |
| `create` | `POST` | `/api/admin/users` |
| `update` | `PUT` | `/api/admin/users/:id` |
| `remove` | `DELETE` | `/api/admin/users/:id` |

## Ana Bileşenler

- **AdminUserFormSheet** — `key={editUser?._id ?? 'create'}` ile create/edit form ayrımı
- **adminUserCreateSchema** / **adminUserEditSchema** — düzenlemede şifre gizli ve opsiyonel
- **AdminUserRoleBadge** — `super_admin`, `operator`, vb.

## İş Kuralları

- Kendi hesabını silme kısıtı backend'de olabilir.
- Düzenleme formu create şemasıyla karışmaması için ayrı Zod schema kullanılır.
