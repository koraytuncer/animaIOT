import { Redirect, Tabs } from 'expo-router';
import { Cpu, LayoutDashboard, PawPrint, UserCog, Warehouse, type LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';
import { AppTabBar } from '@/components/common/AppTabBar';
import { ErrorState, LoadingScreen } from '@/components/widgets';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';

// Sekme ikonları — uygulamanın tek ikon seti olan Lucide'dan.
function tabIcon(IconComponent: LucideIcon) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <IconComponent size={size} color={color} />;
  };
}

/** Bireysel/kurumsal auth durumu + çiftlik/şirket-profil kontrolü — web'deki ProtectedRoute+RequireFarm karşılığı. */
export default function AppLayout() {
  const { t } = useTranslation();
  const { isAuthenticated, hasHydrated, user } = useAuth();
  // Hydration bitmeden ve token yokken istek atılmaz (boşuna 401 + refresh rotasyonu olmasın).
  const {
    data: farms,
    isPending: farmsPending,
    isError: farmsError,
    refetch: refetchFarms,
    isRefetching: farmsRefetching,
  } = useFarms({ enabled: hasHydrated && isAuthenticated });

  if (!hasHydrated) return <LoadingScreen />;
  if (!isAuthenticated) return <Redirect href="/login" />;

  const isCorporate = user?.accountType === 'corporate';
  const hasCorporateInfo = !!(user?.taxNumber && user?.companyName);

  if (isCorporate && !hasCorporateInfo) {
    return <Redirect href="/onboarding" />;
  }

  // Çiftlik listesi alınamadıysa (çevrimdışı / sunucu hatası) kullanıcı "çiftlik oluştur"
  // akışına ATILMAZ — hata söylenir, tekrar deneme sunulur.
  if (farmsError && !farms) {
    return (
      <ErrorState
        fullScreen
        title={t('common:status.offlineTitle')}
        description={t('common:status.offlineDescription')}
        onRetry={() => void refetchFarms()}
        retrying={farmsRefetching}
      />
    );
  }

  if (farmsPending) return <LoadingScreen />;

  if (!farms || farms.length === 0) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen
        name="index"
        options={{ title: t('common:nav.home'), tabBarIcon: tabIcon(LayoutDashboard) }}
      />
      <Tabs.Screen name="farms/index" options={{ title: t('farms:title'), tabBarIcon: tabIcon(Warehouse) }} />
      <Tabs.Screen name="animals/index" options={{ title: t('animals:title'), tabBarIcon: tabIcon(PawPrint) }} />
      <Tabs.Screen name="devices/index" options={{ title: t('devices:title'), tabBarIcon: tabIcon(Cpu) }} />
      <Tabs.Screen name="settings" options={{ title: t('common:nav.settings'), tabBarIcon: tabIcon(UserCog) }} />
    </Tabs>
  );
}
