---
name: ui-conventions
description: AnimaIOT web/admin UI — shadcn New York, OKLCH token'lar, form/dialog kalıpları, bileşen yerleşimi.
---

# UI conventions

Kaynak token'lar: `packages/ui/src/styles/index.css` (web ve admin import eder). Ortak UI: `@repo/ui` (`packages/ui/src/components/`).

## Yığın (keşfedilebilir özet)

- shadcn/ui New York, neutral base; Radix; Tailwind v4 CSS variables
- OKLCH; grayscale + durum accent'leri (`--destructive`, `--success`, `--info`, `--warning`)
- Font: Geist Variable (`--font-sans`)
- Icon: Lucide
- Form: React Hook Form + Zod v4 + `@hookform/resolvers`
- State/data: Zustand, TanStack Query, Axios (`/api` proxy)
- Routing: React Router DOM v7
- `cn()` = clsx + tailwind-merge; variant'lar CVA

Dark sidebar-primary mavi accent kullanır: `oklch(0.488 0.243 264.376)`. Durum renkleri için Tailwind'in hazır `*-500` sınıflarını kullanma.

## Yerleşim

| Ne | Nerede |
|----|--------|
| shadcn primitives | `packages/ui/src/components/` (`@repo/ui`) |
| Ortak (DataTable, PageHeader, ConfirmDialog…) | `src/components/common/` |
| Sidebar | `src/components/sidebar/` |
| Layout | `src/core/layouts/` |
| Sayfa/feature | ilgili feature klasörü |

Yeni bileşen: önce `npx shadcn@latest add <component>`; mevcut varsa yeniden yazma.

## Stil yargısı

Çevreleyen dosyanın class/comment yoğunluğuna uy. Inline style ve yeni renk token'ı eklemek istisna; gerekirse `packages/ui/src/styles/index.css` variable sistemine ekle (oklch). Mobile breakpoint ~768px (`useIsMobile`).

## Form dialog

`form.reset()` dialog **açılırken** — kapanış animasyonunda alanların sıfırlanması görünür. Referans bileşenler: `AnimalFormDialog`, `DeviceFormDialog`, `FarmFormDialog` (web); admin sheet/dialog'lar aynı kalıp.
