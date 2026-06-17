import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Activity,
  Heart,
  Thermometer,
  Droplets,
  Zap,
  Cpu,
  BatteryMedium,
  ImagePlus,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { useAnimalDetail } from '../hooks/useAnimals';
import { useLiveTelemetry } from '../hooks/useLiveTelemetry';
import type {
  AnimalTelemetry,
  AnimalDevice,
  AnimalHistoryPoint,
} from '../types/animalDetailTypes';
import type { Animal } from '../types/animalTypes';

const ANIMAL_TYPE_LABELS: Record<string, string> = {
  buyukbas: 'Büyükbaş',
  kucukbas: 'Küçükbaş',
};

const GENDER_LABELS: Record<string, string> = {
  male: 'Erkek',
  female: 'Dişi',
};

const chartConfig = {
  bodyTemperature: { label: 'Sıcaklık (°C)', color: 'var(--chart-1)' },
  heartRate: { label: 'Nabız (bpm)', color: 'var(--chart-2)' },
  animalActivity: { label: 'Aktivite', color: 'var(--chart-3)' },
} satisfies ChartConfig;

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat önce`;
  return `${Math.floor(hours / 24)} gün önce`;
}

/* ---------------- Ortak ---------------- */

function InfoRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children ?? <span className="text-sm font-semibold">{value}</span>}
    </div>
  );
}

const STATUS_BADGE: Record<
  string,
  { label: string; className: string }
> = {
  active: { label: 'Aktif', className: 'bg-green-500 text-white' },
  sick: { label: 'Hasta', className: 'bg-destructive text-white' },
  sold: { label: 'Satıldı', className: 'bg-muted text-muted-foreground' },
  dead: { label: 'Öldü', className: 'bg-muted text-muted-foreground' },
};

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_BADGE[status] ?? STATUS_BADGE.sold;
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

/* ---------------- Sol: Resim + Hayvan Bilgileri ---------------- */

function AnimalInfoCard({ animal }: { animal: Animal }) {
  const infoRows = [
    { label: 'Küpe No', value: animal.earTag },
    { label: 'İsim', value: animal.name || '—' },
    {
      label: 'Tip',
      value: ANIMAL_TYPE_LABELS[animal.animalType] ?? animal.animalType,
    },
    { label: 'Irk', value: animal.breed },
    { label: 'Cinsiyet', value: GENDER_LABELS[animal.gender] ?? animal.gender },
    {
      label: 'Doğum Tarihi',
      value: animal.birthDate
        ? new Date(animal.birthDate).toLocaleDateString('tr-TR')
        : '—',
    },
  ];

  return (
    <Card className="gap-0 overflow-hidden py-0">
      {/* Resim yükleme */}
      <div className="p-5">
        <button
          type="button"
          className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-ring hover:bg-accent/40"
        >
          <ImagePlus className="h-8 w-8" />
          <span className="text-sm font-medium">Resim Yükle</span>
        </button>
      </div>

      {/* Hayvan bilgileri */}
      <div className="divide-y px-5 pb-5">
        {infoRows.map((row) => (
          <InfoRow key={row.label} label={row.label} value={row.value} />
        ))}
        <InfoRow label="Durum">
          <StatusBadge status={animal.status} />
        </InfoRow>
      </div>
    </Card>
  );
}

/* ---------------- Cihaz Bilgileri (chart yanı) ---------------- */

function batteryStyle(battery: number) {
  if (battery <= 20) return { bar: 'bg-destructive', text: 'text-destructive' };
  if (battery <= 50) return { bar: 'bg-yellow-500', text: 'text-yellow-600' };
  return { bar: 'bg-green-500', text: 'text-green-600' };
}

function DeviceCard({ data }: { data: AnimalDevice }) {
  const battery = batteryStyle(data.battery);
  const rows = [
    { label: 'Cihaz Kodu', value: data.deviceCode, icon: Cpu },
    {
      label: 'Kapak',
      value: data.coverStatus === 'closed' ? 'Kapalı' : 'Açık',
    },
    {
      label: 'Son İletişim',
      value: timeAgo(data.lastCommunication),
    },
  ];

  return (
    <Card className="gap-0">
      <CardHeader className="flex items-start justify-between pb-3">
        <CardTitle className="text-base">Cihaz Bilgileri</CardTitle>
        {/* Batarya sağ üst köşe */}
        <div className={`flex items-center gap-1.5 ${battery.text}`}>
          <BatteryMedium className="h-5 w-5" />
          <span className="text-xl font-bold tabular-nums leading-none">
            %{data.battery}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {/* Diğer bilgiler — kompakt */}
        <div className="divide-y divide-border">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-2 py-2.5"
            >
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                {row.label}
              </span>
              <span className="truncate text-sm font-semibold">{row.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------------- Sağ İçerik ---------------- */

interface MetricCard {
  label: string;
  value: string;
  icon: typeof Activity;
}

function TelemetryGrid({ data }: { data: AnimalTelemetry }) {
  const cards: MetricCard[] = [
    { label: 'Hayvan Aktivitesi', value: `${data.animalActivity}`, icon: Activity },
    { label: 'Vücut Sıcaklığı', value: `${data.bodyTemperature}°`, icon: Thermometer },
    { label: 'Nabız', value: `${data.heartRate}`, icon: Heart },
    { label: 'Kan Oksijen', value: `%${data.bloodOxygen}`, icon: Droplets },
    { label: 'Aşım Aktivitesi', value: `%${data.breedingActivity}`, icon: Zap },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.label} className="py-0">
          <CardContent className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-5">
            {/* İkon sağ üst */}
            <div className="flex justify-end">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted sm:h-10 sm:w-10">
                <card.icon className="h-4 w-4 text-foreground sm:h-5 sm:w-5" />
              </div>
            </div>
            {/* Değer + açıklama sol */}
            <div className="text-left">
              <p className="text-2xl font-bold tabular-nums tracking-tight transition-all duration-500 sm:text-4xl">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                {card.label}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function HistoryChart({ data }: { data: AnimalHistoryPoint[] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Son 30 Gün</CardTitle>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillHeart" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillActivity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(v) =>
                new Date(v).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
              }
            />
            <YAxis tickLine={false} axisLine={false} width={32} />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(v) =>
                    new Date(v).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })
                  }
                  indicator="dot"
                />
              }
            />
            <Area dataKey="animalActivity" type="monotone" fill="url(#fillActivity)" stroke="var(--chart-3)" strokeWidth={1.5} />
            <Area dataKey="heartRate" type="monotone" fill="url(#fillHeart)" stroke="var(--chart-2)" strokeWidth={1.5} />
            <Area dataKey="bodyTemperature" type="monotone" fill="url(#fillTemp)" stroke="var(--chart-1)" strokeWidth={1.5} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/* ---------------- Sayfa ---------------- */

export function AnimalDetailContainer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useAnimalDetail(id);
  const live = useLiveTelemetry(
    data?.telemetry ?? {
      animalActivity: 0,
      breedingActivity: 0,
      bodyTemperature: 0,
      heartRate: 0,
      bloodOxygen: 0,
      updatedAt: new Date().toISOString(),
    },
  );

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          <Skeleton className="h-[480px] w-full lg:w-80" />
          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
            <Skeleton className="h-[360px]" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { animal, device, history } = data;

  return (
    <div className="p-6 lg:p-8">
      {/* Üst bar */}
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">Hayvan Detayı</h1>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sol: resim + hayvan bilgileri + cihaz bilgileri */}
        <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-80">
          <AnimalInfoCard animal={animal} />
          <DeviceCard data={device} />
        </aside>

        {/* Sağ içerik */}
        <main className="flex-1 space-y-6">
          <TelemetryGrid data={live} />
          <HistoryChart data={history} />
        </main>
      </div>
    </div>
  );
}
