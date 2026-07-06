import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { useThemeColors, type ThemeColors } from '@/lib/colors';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FarmSwitcher } from '@/features/farms/components/FarmSwitcher';
import { useDashboardSummary } from '@/features/dashboard/hooks/useDashboard';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

// Kartlar için ortak yumuşak gölge + iOS sürekli köşe eğrisi.
const softShadow = { boxShadow: '0 6px 16px rgba(0, 0, 0, 0.05)', borderCurve: 'continuous' as const };

// Tailwind kaynağı statik tarar; tint sınıfları dinamik (`bg-${tint}`) üretilemez, birebir yazılmalı.
const tintBadge: Record<'info' | 'success' | 'warning' | 'primary', string> = {
  info: 'bg-info/10',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  primary: 'bg-secondary',
};

/** Sağ üstteki dairesel aksiyon butonu (bildirim / ekle) — referanstaki nötr yuvarlak butonlar. */
function IconButton({
  icon,
  onPress,
  dot,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  dot?: boolean;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={softShadow}
      className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card active:opacity-70"
    >
      <Ionicons name={icon} size={20} color={colors.foreground} />
      {dot && (
        <View className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border border-card bg-destructive" />
      )}
    </Pressable>
  );
}

/** İstatistik kartı — yumuşak tint'li ikon rozeti + büyük rakam. */
function StatCard({
  icon,
  tint,
  label,
  value,
  footer,
  delay,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  tint: keyof Pick<ThemeColors, 'info' | 'success' | 'warning' | 'primary'>;
  label: string;
  value: number | string;
  footer?: string;
  delay: number;
}) {
  const colors = useThemeColors();
  // primary rozetinde ikon foreground rengiyle çizilir; renkli aksanlarda kendi tonunda.
  const iconColor = tint === 'primary' ? colors.foreground : colors[tint];
  return (
    <Animated.View entering={FadeInDown.duration(400).delay(delay)} className="w-[48%]">
      <View style={softShadow} className="gap-3 rounded-3xl border border-border bg-card p-4">
        <View className={`h-11 w-11 items-center justify-center rounded-2xl ${tintBadge[tint]}`}>
          <Ionicons name={icon} size={22} color={iconColor} />
        </View>
        <Text
          className="text-3xl font-bold text-foreground"
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {value}
        </Text>
        <View className="gap-0.5">
          <Text className="text-sm font-medium text-foreground">{label}</Text>
          {footer && <Text className="text-xs text-muted-foreground">{footer}</Text>}
        </View>
      </View>
    </Animated.View>
  );
}

// Hayvan durumu → sağlık kartındaki renkli nokta tonu.
const statusTint: Record<string, keyof Pick<ThemeColors, 'success' | 'warning' | 'destructive' | 'mutedForeground'>> = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'mutedForeground',
};

export default function DashboardScreen() {
  const { t } = useTranslation('dashboard');
  const colors = useThemeColors();
  const { user } = useAuth();
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: summary, isLoading, refetch, isRefetching } = useDashboardSummary(farmId, !!farmId);

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerClassName="p-5 gap-5"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* Başlık — avatar + selamlama + aksiyon butonları */}
        <Animated.View
          entering={FadeInDown.duration(400)}
          className="flex-row items-center justify-between"
        >
          <View className="flex-1 flex-row items-center gap-3">
            <View
              style={softShadow}
              className="h-12 w-12 items-center justify-center rounded-full border border-border bg-secondary"
            >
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
            <IconButton icon="notifications-outline" dot />
            <IconButton icon="add" />
          </View>
        </Animated.View>

        {/* Aktif çiftlik değiştirici */}
        <Animated.View entering={FadeInDown.duration(400).delay(60)}>
          <FarmSwitcher />
        </Animated.View>

        {/* Hero — sürü durumu özeti (referanstaki insight kartı) */}
        <Animated.View entering={FadeInDown.duration(400).delay(120)}>
          <View
            style={softShadow}
            className="flex-row items-center gap-4 rounded-3xl bg-info/10 p-5"
          >
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-info">
              <Ionicons name="paw" size={26} color="#fff" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-foreground">{t('overview.title')}</Text>
              <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                {t('overview.subtitle')}
              </Text>
            </View>
            <View className="flex-row items-baseline gap-1">
              <Text
                className="text-4xl font-bold text-foreground"
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {summary?.animals.active ?? 0}
              </Text>
              <Text className="text-xs font-medium text-muted-foreground">{t('overview.unit')}</Text>
            </View>
          </View>
        </Animated.View>

        {/* İstatistik ızgarası */}
        <View className="flex-row flex-wrap justify-between gap-y-3">
          <StatCard
            icon="business"
            tint="primary"
            label={t('farms.label')}
            value={summary?.farms.total ?? 0}
            footer={t('farms.footer')}
            delay={160}
          />
          <StatCard
            icon="paw"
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
            icon="hardware-chip"
            tint="warning"
            label={t('devices.label')}
            value={summary?.devices.online ?? 0}
            footer={t('devices.footer')}
            delay={240}
          />
          <StatCard
            icon="link"
            tint="info"
            label={t('assignments.label')}
            value={summary?.assignments.active ?? 0}
            footer={t('assignments.footer')}
            delay={280}
          />
        </View>

        {/* Sağlık dağılımı */}
        <Animated.View entering={FadeInDown.duration(400).delay(320)}>
          <View style={softShadow} className="gap-4 rounded-3xl border border-border bg-card p-5">
            <Text className="text-base font-semibold text-foreground">{t('health.title')}</Text>
            {summary && summary.animals.total > 0 ? (
              <View className="gap-3">
                {summary.healthDistribution.map((item) => {
                  const tint = statusTint[item.status] ?? 'mutedForeground';
                  return (
                    <View key={item.status} className="flex-row items-center gap-3">
                      <View
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: colors[tint] }}
                      />
                      <Text className="flex-1 text-sm text-foreground">
                        {t(`animals:status.${item.status}`, { defaultValue: item.status })}
                      </Text>
                      <Text
                        className="text-sm font-semibold text-foreground"
                        style={{ fontVariant: ['tabular-nums'] }}
                      >
                        {item.count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text className="text-sm text-muted-foreground">{t('health.empty')}</Text>
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}
