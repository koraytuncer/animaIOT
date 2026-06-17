# AnimaIOT - Claude Code Kurallar

## Proje Yapisi
- Monorepo: `apps/web` (React frontend), `apps/api` (Backend)
- Frontend: React 19 + Vite + TypeScript
- State: Zustand, React Query (TanStack Query)
- Routing: React Router DOM v7
- Forms: React Hook Form + Zod v4

## Tasarim Sistemi

### Temel Yaklasim
- **shadcn/ui** (New York style, neutral base) kullanilir
- **Tailwind CSS v4** ile CSS custom properties uzerinden tema yonetimi
- **Radix UI** primitifleri uzerine kurulu eriselebilir bilesenler
- **OKLCH** renk uzayi kullanilir (tum renk degerleri oklch formatinda)
- **Grayscale + accent** felsefesi: minimal renk, notr tonlar agirlikli
- Dark/Light mod destegi `.dark` class ile saglanir

### Renk Paleti
Renkler `apps/web/src/index.css` icinde CSS custom property olarak tanimli.
- Tum renkler **oklch** formatinda
- Primary/secondary/accent/muted hepsi **notr gri tonlari** (chroma = 0)
- Tek renkli accent: `--destructive` (turuncu-kirmizi, hue ~27)
- Dark modda sidebar-primary **mavi** accent kullanir: `oklch(0.488 0.243 264.376)`

### Font
- **Geist Variable** (`@fontsource-variable/geist`)
- Tek font ailesi, heading ve body ayni font
- `--font-sans: 'Geist Variable', sans-serif`

### Border Radius
- Base: `--radius: 0.625rem` (10px)
- sm den 4xl e kadar kademeli olcekleme

### Bilesenler
- shadcn/ui bilesenleri `src/components/ui/` altinda
- Ortak bilesenler `src/components/common/` altinda (DataTable, PageHeader, ConfirmDialog vb.)
- Sidebar bilesenleri `src/components/sidebar/` altinda
- Layout'lar `src/core/layouts/` altinda (MainLayout, AuthLayout)

### Icon
- **Lucide React** kullanilir, baska icon kutuphanesi kullanilmaz

### Utility
- `cn()` fonksiyonu (`clsx` + `tailwind-merge`) ile class birlestirme: `src/lib/utils.ts`
- Bilesenler `class-variance-authority` (CVA) ile variant yonetimi yapar

### Responsive
- Mobile breakpoint: 768px (`useIsMobile` hook)
- Sidebar mobilde collapse olur

## Kodlama Kurallari

### Styling
- Asla inline style kullanma, her zaman Tailwind utility class kullan
- Renk icin asla hardcoded deger kullanma, her zaman semantic token kullan (bg-primary, text-muted-foreground vb.)
- Yeni renk ekleme - index.css deki CSS variable sistemine ekle
- Asla hex/rgb kullanma, oklch formatini kullan

### Bilesenler
- Yeni UI bileseni gerektiginde once shadcn/ui den ekle: `npx shadcn@latest add <component>`
- Mevcut shadcn bileseni varsa onu kullan, sifirdan yazma
- Ortak/paylasilir bilesenler `src/components/common/` altina
- Sayfa bazli bilesenler ilgili feature klasoru altina

### Form
- Form validasyonu icin Zod v4 kullan
- Form state icin React Hook Form kullan
- `@hookform/resolvers` ile entegre et

### Data Fetching
- TanStack React Query kullan
- HTTP client: Axios
- API proxy: `/api` prefix i kullanilir

### Dil
- Kod ve degisken isimleri Ingilizce
- UI metinleri ve kullanici mesajlari Turkce
