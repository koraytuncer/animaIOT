# AnimaIOT - Web Frontend

Hayvan ciftligi IoT yonetim paneli.

## Teknoloji

| Katman | Teknoloji |
|--------|-----------|
| Framework | React 19 + TypeScript |
| Build | Vite + @tailwindcss/vite |
| UI Kit | shadcn/ui (New York style, neutral base) |
| Primitifler | Radix UI |
| Styling | Tailwind CSS v4 + CSS Custom Properties |
| Font | Geist Variable |
| Iconlar | Lucide React |
| State | Zustand |
| Server State | TanStack React Query |
| Routing | React Router DOM v7 |
| Formlar | React Hook Form + Zod v4 |
| Tablolar | TanStack Table |
| Grafikler | Recharts |
| HTTP | Axios |
| Toast | Sonner |
| Tema | next-themes (dark/light) |
| Animasyon | tw-animate-css |

## Tasarim Sistemi

### Renk Paleti

Tum renkler **OKLCH** formatinda tanimlidir. Palet **notr (grayscale)** temellidir.

#### Light Mod

| Token | Deger | Kullanim |
|-------|-------|----------|
| `--background` | `oklch(1 0 0)` | Sayfa arka plani (beyaz) |
| `--foreground` | `oklch(0.145 0 0)` | Ana metin rengi (koyu gri) |
| `--primary` | `oklch(0.205 0 0)` | Birincil butonlar, aksiyonlar |
| `--primary-foreground` | `oklch(0.985 0 0)` | Primary uzerindeki metin |
| `--secondary` | `oklch(0.97 0 0)` | Ikincil elemanlar (acik gri) |
| `--muted` | `oklch(0.97 0 0)` | Deaktif/soluk elemanlar |
| `--muted-foreground` | `oklch(0.556 0 0)` | Ikincil metin (orta gri) |
| `--accent` | `oklch(0.97 0 0)` | Hover/vurgu arka planlari |
| `--destructive` | `oklch(0.577 0.245 27.325)` | Hata/silme (turuncu-kirmizi) |
| `--border` | `oklch(0.922 0 0)` | Kenar cizgileri |
| `--input` | `oklch(0.922 0 0)` | Input alanlari |
| `--ring` | `oklch(0.708 0 0)` | Focus halkasi |
| `--card` | `oklch(1 0 0)` | Kart arka plani |

#### Dark Mod

| Token | Deger | Kullanim |
|-------|-------|----------|
| `--background` | `oklch(0.145 0 0)` | Sayfa arka plani (koyu) |
| `--foreground` | `oklch(0.985 0 0)` | Ana metin (acik) |
| `--primary` | `oklch(0.922 0 0)` | Birincil elemanlar (acik gri) |
| `--secondary` | `oklch(0.269 0 0)` | Ikincil elemanlar (koyu gri) |
| `--muted` | `oklch(0.269 0 0)` | Deaktif elemanlar |
| `--destructive` | `oklch(0.704 0.191 22.216)` | Hata/silme (parlak kirmizi) |
| `--border` | `oklch(1 0 0 / 10%)` | Kenar cizgileri (%10 beyaz) |
| `--input` | `oklch(1 0 0 / 15%)` | Input alanlari (%15 beyaz) |
| `--card` | `oklch(0.205 0 0)` | Kart arka plani |
| `--sidebar-primary` | `oklch(0.488 0.243 264.376)` | Sidebar aktif oge (mavi) |

#### Grafik Renkleri (her iki mod)

5 kademeli gri ton: `chart-1` (en acik, 0.87) -> `chart-5` (en koyu, 0.269)

### Tipografi

- **Font:** Geist Variable (sans-serif)
- Heading ve body ayni font ailesi
- Boyut hiyerarsisi Tailwind `text-*` class lari ile

### Border Radius

Base deger: `0.625rem` (10px)

| Token | Hesaplama | Yaklasik |
|-------|-----------|----------|
| `--radius-sm` | base * 0.6 | 6px |
| `--radius-md` | base * 0.8 | 8px |
| `--radius-lg` | base | 10px |
| `--radius-xl` | base * 1.4 | 14px |
| `--radius-2xl` | base * 1.8 | 18px |

### Button Varyantlari

| Varyant | Gorunum |
|---------|---------|
| `default` | Koyu arka plan, acik metin |
| `destructive` | Kirmizi arka plan, beyaz metin |
| `outline` | Kenarlikli, seffaf arka plan |
| `secondary` | Acik gri arka plan |
| `ghost` | Seffaf, hover da accent |
| `link` | Altcizgili link gorunumu |

**Boyutlar:** `xs`, `sm`, `default`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`

### Badge Varyantlari

`default`, `secondary`, `destructive`, `outline`, `ghost`, `link`

## Klasor Yapisi

```
src/
├── components/
│   ├── ui/           # shadcn/ui bilesenleri (27 adet)
│   ├── common/       # Paylasilir bilesenler (DataTable, PageHeader, ConfirmDialog...)
│   └── sidebar/      # Navigasyon bilesenleri
├── core/
│   └── layouts/      # MainLayout, AuthLayout
├── hooks/            # Custom hook lar (useIsMobile...)
├── lib/
│   └── utils.ts      # cn() utility fonksiyonu
├── index.css         # Global stiller + tema degiskenleri
└── main.tsx          # Uygulama giris noktasi
```

## Yuklu shadcn/ui Bilesenleri

alert-dialog, avatar, badge, button, calendar, card, chart, checkbox, date-picker, dialog, dropdown-menu, form, input, label, popover, select, separator, sheet, sidebar, skeleton, sonner, table, tabs, toggle, toggle-group, tooltip

## Layout

- **Sidebar genisligi:** `calc(var(--spacing) * 72)` (~288px)
- **Header yuksekligi:** `calc(var(--spacing) * 12)` (~48px)
- **Mobile breakpoint:** 768px (sidebar collapse olur)
- **Auth sayfalari:** Ortali kart, max-w-sm, bg-neutral-50

## Gelistirme

```bash
# Bagimliliklari yukle
npm install

# Dev server
npm run dev

# Yeni shadcn bileseni ekle
npx shadcn@latest add <component-name>
```
