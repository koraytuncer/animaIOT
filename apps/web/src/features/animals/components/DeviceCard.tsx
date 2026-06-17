import { BatteryMedium } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AnimalDevice } from '../types/animalDetailTypes';
import { timeAgo, batteryStyle } from '../utils/format';

export function DeviceCard({ data }: { data: AnimalDevice }) {
  const battery = batteryStyle(data.battery);
  const rows = [
    { label: 'Cihaz Kodu', value: data.deviceCode },
    { label: 'Kapak', value: data.coverStatus === 'closed' ? 'Kapalı' : 'Açık' },
    { label: 'Son İletişim', value: timeAgo(data.lastCommunication) },
  ];

  return (
    <Card className="gap-0 bg-gradient-to-t from-primary/1 to-card">
      <CardHeader className="flex items-start justify-between pb-3">
        <CardTitle className="text-base">Cihaz Bilgileri</CardTitle>
        {/* Batarya sağ üst köşe */}
        <div className={`flex items-center gap-1.5 ${battery.text}`}>
          <BatteryMedium className="h-5 w-5" />
          <span className="text-xl font-bold leading-none tabular-nums">
            %{data.battery}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-border/60">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-2 py-2.5"
            >
              <span className="text-sm font-medium text-muted-foreground">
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
