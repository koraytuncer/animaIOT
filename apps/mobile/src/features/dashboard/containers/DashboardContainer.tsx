import { Cpu, Link, PawPrint, Warehouse } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ErrorState, ListGroup, LoadingScreen, StatCard } from '@/components/widgets';
import { useThemeColors } from '@/lib/colors';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FarmSwitcher } from '@/features/farms/components/FarmSwitcher';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { useDashboardSummary } from '../hooks/useDashboard';

/** Sağlık dağılımı noktası — durum → semantik token sınıfı. */
const STATUS_DOT: Record<string, string> = {
  active: 'bg-success',
  sick: 'bg-warning',
  dead: 'bg-destructive',
  sold: 'bg-muted-foreground',
};

export function DashboardContainer() {
  const { t } = useTranslation('dashboard');
  const colors = useThemeColors();
  const { user } = useAuth();
  const farmId = useActiveFarmId();
  const { data: summary, isPending, isError, refetch, isRefetching } = useDashboardSummary(farmId, !!farmId);

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  if (isPending && !!farmId) return <LoadingScreen />;

  return (
    <Screen>
      <ScrollView
        contentContainerClassName="gap-5 px-4 pt-2 pb-6"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.mutedForeground}
          />
        }
      >
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <Text className="text-base font-bold text-foreground">{initials || '?'}</Text>
          </View>
          <View className="flex-1">
            <Text role="heading" className="text-xl font-bold text-foreground" numberOfLines={1}>
              {t('greeting', { name: user?.firstName ?? '' })}
            </Text>
            <Text className="text-sm text-muted-foreground" numberOfLines={1}>
              {t('header.subtitle')}
            </Text>
          </View>
        </View>

        <FarmSwitcher />

        {isError && !summary ? (
          <ErrorState onRetry={() => void refetch()} retrying={isRefetching} />
        ) : (
          <>
            <View
              accessible
              accessibilityLabel={`${t('overview.title')}: ${summary?.animals.active ?? 0} ${t('overview.unit')}`}
              className="flex-row items-center gap-4 rounded-lg bg-secondary p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-md bg-info/10">
                <Icon as={PawPrint} size={24} className="text-info" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-foreground">{t('overview.title')}</Text>
                <Text className="text-xs text-muted-foreground" numberOfLines={2}>
                  {t('overview.subtitle')}
                </Text>
              </View>
              <View className="flex-row items-baseline gap-1">
                <Text className="text-4xl font-bold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                  {summary?.animals.active ?? 0}
                </Text>
                <Text className="text-xs font-medium text-muted-foreground">{t('overview.unit')}</Text>
              </View>
            </View>

            <View className="flex-row flex-wrap justify-between gap-y-3">
              <StatCard
                icon={Warehouse}
                tint="primary"
                label={t('farms.label')}
                value={summary?.farms.total ?? 0}
                footer={t('farms.footer')}
              />
              <StatCard
                icon={PawPrint}
                tint="success"
                label={t('animals.label')}
                value={summary?.animals.active ?? 0}
                footer={
                  summary?.animals.sick
                    ? t('animals.sickFooter', { count: summary.animals.sick })
                    : t('animals.footer')
                }
              />
              <StatCard
                icon={Cpu}
                tint="warning"
                label={t('devices.label')}
                value={summary?.devices.online ?? 0}
                footer={t('devices.footer')}
              />
              <StatCard
                icon={Link}
                tint="info"
                label={t('assignments.label')}
                value={summary?.assignments.active ?? 0}
                footer={t('assignments.footer')}
              />
            </View>

            {summary && summary.animals.total > 0 ? (
              <ListGroup title={t('health.title')} withIcon={false}>
                {summary.healthDistribution.map((item) => (
                  <View key={item.status} className="flex-row items-center gap-3 bg-secondary px-4 py-3">
                    <View
                      className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[item.status] ?? 'bg-muted-foreground'}`}
                    />
                    <Text className="flex-1 text-sm text-foreground">
                      {t(`animals:status.${item.status}`, { defaultValue: item.status })}
                    </Text>
                    <Text className="text-sm font-semibold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                      {item.count}
                    </Text>
                  </View>
                ))}
              </ListGroup>
            ) : (
              <ListGroup title={t('health.title')} withIcon={false}>
                <View className="bg-secondary px-4 py-4">
                  <Text className="text-sm text-muted-foreground">{t('health.empty')}</Text>
                </View>
              </ListGroup>
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
