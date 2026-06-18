import { Info, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface TelemetryAlert {
  message: string;
  link?: { label: string; href: string };
}

interface TelemetryCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  alert?: TelemetryAlert;
}

export function TelemetryCard({
  label,
  value,
  icon: Icon,
  alert,
}: TelemetryCardProps) {
  const { t } = useTranslation('animals');

  return (
    <Card
      className={cn(
        'relative py-0 dark:bg-card',
        alert
          ? 'border-destructive/50 bg-gradient-to-t from-destructive/10 to-card'
          : 'bg-gradient-to-t from-primary/3 to-card',
      )}
    >
      <CardContent className="flex flex-col gap-4 p-4 sm:gap-5 sm:p-5">
        {/* İkon sağ üst */}
        <div className="flex justify-end">
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg sm:h-10 sm:w-10',
              alert ? 'bg-destructive/10' : 'bg-green-500/10',
            )}
          >
            <Icon
              className={cn(
                'h-4 w-4 sm:h-5 sm:w-5',
                alert ? 'text-destructive' : 'text-green-600',
              )}
            />
          </div>
        </div>

        {/* Değer + açıklama sol */}
        <div className="text-left">
          <p
            className={cn(
              'text-2xl font-bold tracking-tight tabular-nums transition-all duration-500 sm:text-4xl',
              alert && 'text-destructive',
            )}
          >
            {value}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            {label}
          </p>
        </div>

        {/* Uyarı: sağ altta pulse'lı info ikonu */}
        {alert && (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label={t('alerts.alertInfo')}
                className="absolute right-3 bottom-3 flex h-6 w-6 items-center justify-center"
              >
                <span className="absolute inline-flex h-4 w-4 animate-ping rounded-full bg-destructive/40" />
                <Info className="relative h-5 w-5 text-destructive" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 text-sm">
              <p className="font-semibold text-destructive">{t('alerts.alertTitle')}</p>
              <p className="mt-1.5 text-muted-foreground">{alert.message}</p>
              {alert.link && (
                <a
                  href={alert.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block font-medium text-foreground underline underline-offset-4"
                >
                  {alert.link.label}
                </a>
              )}
            </PopoverContent>
          </Popover>
        )}
      </CardContent>
    </Card>
  );
}
