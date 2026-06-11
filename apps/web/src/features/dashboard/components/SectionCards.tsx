import { Beef, Cpu, HeartPulse, Warehouse } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Animal } from '@/features/animals/types/animalTypes';
import type { Device } from '@/features/devices/types/deviceTypes';
import type { Farm } from '@/features/farms/types/farmTypes';

interface AssignmentRow {
  _id: string;
}

interface SectionCardsProps {
  farms: Farm[];
  animals: Animal[];
  devices: Device[];
  assignments: AssignmentRow[];
  hasActiveFarm: boolean;
}

export function SectionCards({
  farms,
  animals,
  devices,
  assignments,
  hasActiveFarm,
}: SectionCardsProps) {
  const activeAnimals = animals.filter((animal) => animal.status === 'active').length;
  const sickAnimals = animals.filter((animal) => animal.status === 'sick').length;
  const onlineDevices = devices.filter((device) => device.status === 'online').length;

  const cards = [
    {
      label: 'Çiftlikler',
      value: farms.length,
      badge: `${farms.length} kayıtlı`,
      footer: 'Tüm çiftlikleriniz',
      detail: 'Sidebar üzerinden aktif çiftliği değiştirebilirsiniz.',
      icon: Warehouse,
    },
    {
      label: 'Hayvanlar',
      value: animals.length,
      badge: `${activeAnimals} aktif`,
      footer: sickAnimals > 0 ? `${sickAnimals} hasta hayvan` : 'Aktif çiftlikteki sürü',
      detail: hasActiveFarm ? 'Seçili çiftliğe göre' : 'Çiftlik seçin',
      icon: Beef,
    },
    {
      label: 'Cihazlar',
      value: devices.length,
      badge: `${onlineDevices} çevrimiçi`,
      footer: 'Takip cihazları',
      detail: 'Aktif çiftlik cihazları',
      icon: Cpu,
    },
    {
      label: 'Atamalar',
      value: assignments.length,
      badge: 'Aktif',
      footer: 'Cihaz-hayvan eşleşmeleri',
      detail: 'Şu an takip edilen hayvanlar',
      icon: HeartPulse,
    },
  ] as const;

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      {cards.map((card) => (
        <Card key={card.label} className="@container/card">
          <CardHeader>
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {card.value}
            </CardTitle>
            <CardAction>
              <Badge variant="outline">{card.badge}</Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="flex gap-2 font-medium">
              <card.icon className="size-4" />
              {card.footer}
            </div>
            <div className="text-muted-foreground">{card.detail}</div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
