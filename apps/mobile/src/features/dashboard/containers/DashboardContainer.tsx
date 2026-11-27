import { Skeleton } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { ErrorView } from '@/components/StateViews';
import { ANIMAL_STATUS_TONE } from '@/features/animals/utils/status';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FarmSwitcher } from '@/features/farms/components/FarmSwitcher';
import { useActiveFarmId } from '@/features/farms/hooks/useActiveFarmId';
import { Row, ScreenHeader, Section, Stat, StatGrid, StatusText, useColors, useScreenScroll } from '@/ui';
import { useDashboardSummary } from '../hooks/useDashboard';

/**
 * Ana sayfa — aktif çiftlik, dört sayı karosu ve sağlık dağılımı. Yalnızca sunucudan gelen
 * gerçek veri gösterilir (hava durumu kartı sahte veri gösterdiği için kaldırıldı).
 */
export function DashboardContainer() {
  const { t } = useTranslation('dashboard');
  const colors = useColors();
  const scroll = useScreenScroll();
  const { user } = useAuth();
  const farmId = useActiveFarmId();
  const { data: summary, isPending, isError, refetch, isRefetching } = useDashboardSummary(farmId, !!farmId);

  const loading = isPending && !!farmId;
  const sick = summary?.animals.sick ?? 0;

  return (
    <>
      <ScreenHeader large title={user?.firstName ? t('greeting', { name: user.firstName }) : t('welcome')} />
      <ScrollView
        {...scroll}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.muted} />
        }
      >
        <FarmSwitcher />

        {loading ? (
          <View className="gap-3">
            <Skeleton className="h-28 w-full rounded-2xl" label={t('common:status.loading')} />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </View>
        ) : isError && !summary ? (
          <ErrorView onRetry={() => void refetch()} retrying={isRefetching} />
        ) : (
          <>
            <View className="gap-3">
              <StatGrid>
                <Stat
                  label={t('animals.label')}
                  value={summary?.animals.active ?? 0}
                  caption={sick > 0 ? t('animals.sickFooter', { count: sick }) : t('animals.footer')}
                  attention={sick > 0}
                />
                <Stat label={t('devices.label')} value={summary?.devices.online ?? 0} caption={t('devices.footer')} />
              </StatGrid>
              <StatGrid>
                <Stat
                  label={t('assignments.label')}
                  value={summary?.assignments.active ?? 0}
                  caption={t('assignments.footer')}
                />
                <Stat label={t('farms.label')} value={summary?.farms.total ?? 0} caption={t('farms.footer')} />
              </StatGrid>
            </View>

            <Section title={t('health.title')}>
              {summary && summary.animals.total > 0 ? (
                summary.healthDistribution.map((item) => (
                  <View
                    key={item.status}
                    accessible
                    className="min-h-12 flex-row items-center justify-between gap-3 px-4 py-3"
                  >
                    <StatusText tone={ANIMAL_STATUS_TONE[item.status] ?? 'muted'}>
                      {t(`animals:status.${item.status}`, { defaultValue: item.status })}
                    </StatusText>
                    <Text className="text-base font-semibold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                      {item.count}
                    </Text>
                  </View>
                ))
              ) : (
                <Row title={t('health.empty')} />
              )}
            </Section>
          </>
        )}
      </ScrollView>
    </>
  );
}
