import { Beef, Cpu, HeartPulse, Warehouse } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { DashboardSummary } from '../types/dashboardTypes';

interface SectionCardsProps {
  summary: DashboardSummary;
  hasActiveFarm: boolean;
}

export function SectionCards({ summary, hasActiveFarm }: SectionCardsProps) {
  const { t } = useTranslation('dashboard');

  const cards = [
    {
      label: t('farms.label'),
      value: summary.farms.total,
      badge: t('farms.badge', { count: summary.farms.total }),
      footer: t('farms.footer'),
      detail: t('farms.detail'),
      icon: Warehouse,
    },
    {
      label: t('animals.label'),
      value: summary.animals.total,
      badge: t('animals.badge', { count: summary.animals.active }),
      footer:
        summary.animals.sick > 0
          ? t('animals.sickFooter', { count: summary.animals.sick })
          : t('animals.footer'),
      detail: hasActiveFarm ? t('animals.detailActive') : t('animals.detailNone'),
      icon: Beef,
    },
    {
      label: t('devices.label'),
      value: summary.devices.total,
      badge: t('devices.badge', { count: summary.devices.online }),
      footer: t('devices.footer'),
      detail: t('devices.detail'),
      icon: Cpu,
    },
    {
      label: t('assignments.label'),
      value: summary.assignments.active,
      badge: t('assignments.badge'),
      footer: t('assignments.footer'),
      detail: t('assignments.detail'),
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
