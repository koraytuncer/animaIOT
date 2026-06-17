import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface TelemetryCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
}

export function TelemetryCard({ label, value, icon: Icon }: TelemetryCardProps) {
  return (
    <Card className="bg-gradient-to-t from-primary/3 to-card py-0 dark:bg-card">
      <CardContent className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-5">
        {/* İkon sağ üst */}
        <div className="flex justify-end">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted sm:h-10 sm:w-10">
            <Icon className="h-4 w-4 text-foreground sm:h-5 sm:w-5" />
          </div>
        </div>
        {/* Değer + açıklama sol */}
        <div className="text-left">
          <p className="text-2xl font-bold tracking-tight tabular-nums transition-all duration-500 sm:text-4xl">
            {value}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            {label}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
