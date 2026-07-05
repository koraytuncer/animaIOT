import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { Card, CardContent, Text } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDashboardSummary } from '@/features/dashboard/hooks/useDashboard';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

function StatCard({
  icon,
  label,
  value,
  footer,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number | string;
  footer?: string;
}) {
  return (
    <Card className="w-[47%] gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-muted-foreground">{label}</Text>
        <Ionicons name={icon} size={18} color="rgb(var(--muted-foreground))" />
      </View>
      <Text className="text-2xl font-bold text-foreground">{value}</Text>
      {footer && <Text className="text-xs text-muted-foreground">{footer}</Text>}
    </Card>
  );
}

export default function DashboardScreen() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: summary, isLoading, refetch, isRefetching } = useDashboardSummary(farmId, !!farmId);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="p-4 gap-4"
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      <View className="mb-2">
        <Text className="text-2xl font-bold text-foreground">
          {t('welcome', { defaultValue: 'Merhaba' })}, {user?.firstName}
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-3">
        <StatCard
          icon="business"
          label={t('farms.label')}
          value={summary?.farms.total ?? 0}
          footer={t('farms.footer')}
        />
        <StatCard
          icon="paw"
          label={t('animals.label')}
          value={summary?.animals.active ?? 0}
          footer={
            summary?.animals.sick ? t('animals.sickFooter', { count: summary.animals.sick }) : t('animals.footer')
          }
        />
        <StatCard
          icon="hardware-chip"
          label={t('devices.label')}
          value={summary?.devices.online ?? 0}
          footer={t('devices.footer')}
        />
        <StatCard
          icon="link"
          label={t('assignments.label')}
          value={summary?.assignments.active ?? 0}
          footer={t('assignments.footer')}
        />
      </View>

      <Card>
        <CardContent>
          <Text className="mb-1 text-base font-semibold text-foreground">{t('health.title')}</Text>
          {summary && summary.animals.total > 0 ? (
            <View className="gap-2">
              {summary.healthDistribution.map((item) => (
                <View key={item.status} className="flex-row items-center justify-between">
                  <Text className="text-sm text-foreground">{item.status}</Text>
                  <Text className="text-sm font-medium text-muted-foreground">{item.count}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text className="text-sm text-muted-foreground">{t('health.empty')}</Text>
          )}
        </CardContent>
      </Card>
    </ScrollView>
  );
}
