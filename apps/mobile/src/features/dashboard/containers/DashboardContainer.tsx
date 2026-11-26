import { Avatar, Badge, Frame, Kpi, Skeleton, Text } from 'panelui-native';
import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { Page } from '@/components/Page';
import { ErrorView } from '@/components/StateViews';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { FarmSwitcher } from '@/features/farms/components/FarmSwitcher';
import { AnimalIcon, AssignmentIcon, DeviceIcon, FarmIcon } from '@/lib/icons';
import { WeatherCard } from '../components/WeatherCard';
import { useDashboardSummary } from '../hooks/useDashboard';

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

/** Sağlık dağılımı noktası — durum → PanelUI Badge varyantı (semantik renk). */
const STATUS_BADGE: Record<string, BadgeVariant> = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'secondary',
};

function StatTile({
  icon,
  label,
  value,
  footer,
  colorIndex,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  footer: string;
  colorIndex: 1 | 2 | 3 | 4 | 5;
}) {
  return (
    <Kpi colorIndex={colorIndex} goodDirection="none">
      <Kpi.Header>
        <Kpi.Icon>{icon}</Kpi.Icon>
        <Kpi.Title>{label}</Kpi.Title>
      </Kpi.Header>
      <Kpi.Value>{value}</Kpi.Value>
      <Kpi.Footer>
        <Text size="xs" muted numberOfLines={1} className="flex-1">
          {footer}
        </Text>
      </Kpi.Footer>
    </Kpi>
  );
}

export function DashboardContainer() {
  const { t } = useTranslation('dashboard');
  const insets = useSafeAreaInsets();
  const [muted, chart1, chart2, chart3, chart4] = useCSSVariable([
    '--color-muted-foreground',
    '--color-chart-1',
    '--color-chart-2',
    '--color-chart-3',
    '--color-chart-4',
  ]) as (string | undefined)[];
  const { user } = useAuth();
  const farmId = useActiveFarmId();
  const { data: summary, isPending, isError, refetch, isRefetching } = useDashboardSummary(farmId, !!farmId);

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toLocaleUpperCase();
  const loading = isPending && !!farmId;

  return (
    <Page
      title={t('greeting', { name: user?.firstName ?? '' })}
      description={t('header.subtitle')}
      actions={<Avatar size="sm" fallback={initials || '?'} />}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 16 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={muted} />
        }
      >
        <FarmSwitcher />
        <WeatherCard />

        {loading ? (
          <View className="gap-3">
            <Skeleton className="h-28 w-full rounded-xl" label={t('common:status.loading')} />
            <Skeleton className="h-28 w-full rounded-xl" />
          </View>
        ) : isError && !summary ? (
          <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
        ) : (
          <>
            <Kpi.Group orientation="horizontal" separated={false}>
              <StatTile
                icon={<FarmIcon color={chart1} />}
                colorIndex={1}
                label={t('farms.label')}
                value={summary?.farms.total ?? 0}
                footer={t('farms.footer')}
              />
              <StatTile
                icon={<AnimalIcon color={chart2} />}
                colorIndex={2}
                label={t('animals.label')}
                value={summary?.animals.active ?? 0}
                footer={
                  summary?.animals.sick
                    ? t('animals.sickFooter', { count: summary.animals.sick })
                    : t('animals.footer')
                }
              />
            </Kpi.Group>
            <Kpi.Group orientation="horizontal" separated={false}>
              <StatTile
                icon={<DeviceIcon color={chart3} />}
                colorIndex={3}
                label={t('devices.label')}
                value={summary?.devices.online ?? 0}
                footer={t('devices.footer')}
              />
              <StatTile
                icon={<AssignmentIcon color={chart4} />}
                colorIndex={4}
                label={t('assignments.label')}
                value={summary?.assignments.active ?? 0}
                footer={t('assignments.footer')}
              />
            </Kpi.Group>

            <Frame>
              <Frame.Header>
                <Frame.Title>{t('health.title')}</Frame.Title>
              </Frame.Header>
              <Frame.Panel>
                {summary && summary.animals.total > 0 ? (
                  summary.healthDistribution.map((item) => (
                    <Frame.Row key={item.status}>
                      <Frame.Content>
                        <Badge className="self-start" variant={STATUS_BADGE[item.status] ?? 'secondary'}>
                          {t(`animals:status.${item.status}`, { defaultValue: item.status })}
                        </Badge>
                      </Frame.Content>
                      <Frame.Actions>
                        <Text weight="semibold" style={{ fontVariant: ['tabular-nums'] }}>
                          {item.count}
                        </Text>
                      </Frame.Actions>
                    </Frame.Row>
                  ))
                ) : (
                  <Frame.Row>
                    <Frame.Content>
                      <Frame.Description>{t('health.empty')}</Frame.Description>
                    </Frame.Content>
                  </Frame.Row>
                )}
              </Frame.Panel>
            </Frame>
          </>
        )}
      </ScrollView>
    </Page>
  );
}
