---
name: design-system
description: AnimaIOT tasarim sistemi - shadcn/ui New York style, neutral base, OKLCH renkler, Geist font, grayscale palet
metadata:
  type: project
---

AnimaIOT projesi shadcn/ui (New York style, neutral base) uzerine kurulu bir tasarim sistemi kullaniyor. `apps/web` ve `apps/admin` ayni `@repo/ui` paketini ve OKLCH token setini paylasir.

Temel ozellikler:
- Tailwind CSS v4 + CSS custom properties (OKLCH renk uzayi)
- Grayscale/notr palet - tek renkli accent: destructive (turuncu-kirmizi)
- Dark modda sidebar-primary mavi accent: oklch(0.488 0.243 264.376)
- Geist Variable font (tek font ailesi)
- Border radius base: 0.625rem
- Lucide React icon kutuphanesi
- CVA (class-variance-authority) ile variant yonetimi
- cn() utility (clsx + tailwind-merge)

**How to apply:** Yeni UI kodu yazarken her zaman semantic token kullan (bg-primary, text-muted-foreground vb.), hardcoded renk kullanma. Yeni bilesen gerektiginde once shadcn/ui den ekle. Renkler oklch formatinda olmali.
