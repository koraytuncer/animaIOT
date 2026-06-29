# Users Feature (Yer Tutucu)

## Amaç

Gelecekteki **genel kullanıcı yönetimi** için placeholder. Şu an işlevsel değil.

## Durum

- `UsersContainer` yalnızca "Kullanıcı listesi buraya gelecek" mesajı gösterir.
- **Route tanımlı değil** — `AppRoutes.tsx` içinde import yok.
- Admin ekip yönetimi için [Admin Users](../admin-users/README.md) kullanılır.

## Bağlı Modüller

| Modül | İlişki |
|-------|--------|
| [Admin Users](../admin-users/README.md) | Aktif admin kullanıcı CRUD |
| [Auth](../auth/README.md) | Bireysel kullanıcılar web uygulamasında |

## Klasör Yapısı

```
users/
└── containers/UsersContainer.tsx
```

## Geliştirme Notları

Bu feature ya kaldırılacak ya da bireysel (`individual`) kullanıcı listesi için genişletilecek. API tarafında ayrı admin endpoint gerekebilir.
