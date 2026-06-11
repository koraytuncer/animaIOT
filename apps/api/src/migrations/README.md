# MongoDB Migrations

Tek komutla bekleyen tüm migration'ları sırayla çalıştırır:

```bash
npm run migrate
```

## Nasıl çalışır

- Her migration `src/migrations/scripts/` altında tanımlıdır
- Sıra `src/migrations/registry.ts` dosyasında belirlenir
- Uygulanan migration'lar `migrations` koleksiyonunda tutulur (aynı migration iki kez çalışmaz)
- Yeni migration eklemek: script yaz → `registry.ts`'e ekle → `npm run migrate`

## Mevcut migration'lar

| Migration | Açıklama |
|-----------|----------|
| `20260611200000-seed-animal-types` | `animaltypes` koleksiyonuna 3 kayıt (koyun, keçi, büyükbaş) + gömülü ırklar; `animals` kayıtlarını normalize eder |
| `20260611210000-drop-animal-genders` | Gereksiz `animalgenders` koleksiyonunu kaldırır |

Seed verisi: `src/migrations/data/animal-types.seed.ts`

## Koleksiyonlar

- **`animaltypes`** — 3 kayıt, her birinde `breeds: [{ code, label }]`
- **`migrations`** — uygulanan migration takibi (sistem koleksiyonu)

Cinsiyet ve durum (`gender`, `status`) kod tarafında enum olarak kalır; veritabanında ayrı tablo tutulmaz.

API `GET /api/animals/taxonomy` → tipler ve ırklar DB'den, cinsiyet seçenekleri enum'dan döner.
