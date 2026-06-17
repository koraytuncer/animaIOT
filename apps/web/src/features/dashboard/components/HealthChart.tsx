import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import type { DashboardSummary } from '../types/dashboardTypes';

const STATUS_KEYS: Record<string, string> = {
  active: 'animals:status.active',
  sick: 'animals:status.sick',
  sold: 'animals:status.sold',
  dead: 'animals:status.dead',
};

interface HealthChartProps {
  distribution: DashboardSummary['healthDistribution'];
  total: number;
}

export function HealthChart({ distribution, total }: HealthChartProps) {
  const { t } = useTranslation(['dashboard', 'animals']);

  const chartConfig = {
    count: {
      label: t('animals:title'),
      color: 'var(--chart-1)',
    },
  } satisfies ChartConfig;

  const chartData = useMemo(
    () =>
      distribution.map((item) => ({
        status: t(STATUS_KEYS[item.status] as never) ?? item.status,
        count: item.count,
      })),
    [distribution, t],
  );

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>{t('dashboard:health.title')}</CardTitle>
        <CardDescription>
          {t('dashboard:health.description', { count: total })}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {total === 0 ? (
          <div className="flex aspect-auto h-[250px] w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            {t('dashboard:health.empty')}
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <BarChart data={chartData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="status"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar
                dataKey="count"
                fill="var(--color-count)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
