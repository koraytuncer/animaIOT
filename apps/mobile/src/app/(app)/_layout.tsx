import { Redirect, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErrorState, LoadingScreen } from '@/components/widgets';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';

/**
 * Authed alan — Stack. Tab'lar `(tabs)` grubunda; detay/form sayfaları Stack seviyesinde
 * oldukları için üzerine kayarak gelir ve alt bar otomatik gizlenir
 * (web'deki ProtectedRoute + RequireFarm karşılığı).
 */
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
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="animals/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="animals/new" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="animals/edit/[id]" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
