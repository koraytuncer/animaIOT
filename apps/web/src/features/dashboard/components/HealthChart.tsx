import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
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

const STATUS_LABELS: Record<string, string> = {
  active: 'Aktif',
  sick: 'Hasta',
  sold: 'Satıldı',
  dead: 'Öldü',
};

const chartConfig = {
  count: {
    label: 'Hayvan',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig;

interface HealthChartProps {
  distribution: DashboardSummary['healthDistribution'];
  total: number;
}

export function HealthChart({ distribution, total }: HealthChartProps) {
  const chartData = useMemo(
    () =>
      distribution.map((item) => ({
        status: STATUS_LABELS[item.status] ?? item.status,
        count: item.count,
      })),
    [distribution],
  );

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Hayvan Sağlık Durumu</CardTitle>
        <CardDescription>
          Toplam {total} hayvanın durum dağılımı
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {total === 0 ? (
          <div className="flex aspect-auto h-[250px] w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            Aktif çiftlikte hayvan yok.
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
