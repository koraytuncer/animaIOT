import { Bell, Cpu, Link, PawPrint, Plus, Warehouse } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Card, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { LoadingScreen, StatCard } from '@/components/widgets';
import { useThemeColors, type ThemeColors } from '@/lib/colors';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';
import { DashboardIconButton } from '../components/DashboardIconButton';
import { WeatherCard } from '../components/WeatherCard';
import { useDashboardSummary } from '../hooks/useDashboard';

const statusTint: Record<string, keyof Pick<ThemeColors, 'success' | 'warning' | 'destructive' | 'mutedForeground'>> = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'mutedForeground',
};

export function DashboardContainer() {
  const { t } = useTranslation('dashboard');
  const colors = useThemeColors();
  const { user } = useAuth();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: summary, isLoading, refetch, isRefetching } = useDashboardSummary(farmId, !!farmId);

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  if (isLoading) return <LoadingScreen />;

  return (
    <Screen>
      <ScrollView
        contentContainerClassName="gap-5 p-5"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        <Animated.View entering={FadeInDown.duration(400)} className="flex-row items-center justify-between">
          <View className="flex-1 flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-full border border-border bg-secondary">
              <Text className="text-base font-bold text-foreground">{initials || '?'}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-foreground" numberOfLines={1}>
                {t('welcome')}, {user?.firstName} 👋
              </Text>
              <Text className="text-sm text-muted-foreground" numberOfLines={1}>
                {t('header.subtitle')}
              </Text>
            </View>
          </View>
          <View className="flex-row gap-2">
            <DashboardIconButton icon={Bell} dot />
            <DashboardIconButton icon={Plus} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(60)}>
          <WeatherCard />
        </Animated.View>

        <View className="flex-row flex-wrap justify-between gap-y-3">
          <StatCard
            icon={Warehouse}
            tint="primary"
            label={t('farms.label')}
            value={summary?.farms.total ?? 0}
            footer={t('farms.footer')}
            delay={160}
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
            delay={200}
          />
          <StatCard
            icon={Cpu}
            tint="warning"
            label={t('devices.label')}
            value={summary?.devices.online ?? 0}
            footer={t('devices.footer')}
            delay={240}
          />
          <StatCard
            icon={Link}
            tint="info"
            label={t('assignments.label')}
            value={summary?.assignments.active ?? 0}
            footer={t('assignments.footer')}
            delay={280}
          />
        </View>

        <Animated.View entering={FadeInDown.duration(400).delay(320)}>
          <Card className="p-5">
            <Text className="text-base font-semibold text-foreground">{t('health.title')}</Text>
            {summary && summary.animals.total > 0 ? (
              <View className="gap-3">
                {summary.healthDistribution.map((item) => {
                  const tint = statusTint[item.status] ?? 'mutedForeground';
                  return (
                    <View key={item.status} className="flex-row items-center gap-3">
                      <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[tint] }} />
                      <Text className="flex-1 text-sm text-foreground">
                        {t(`animals:status.${item.status}`, { defaultValue: item.status })}
                      </Text>
                      <Text className="text-sm font-semibold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                        {item.count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text className="text-sm text-muted-foreground">{t('health.empty')}</Text>
            )}
          </Card>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}
