import { Redirect, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErrorView, LoadingView } from '@/components/StateViews';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useColors, useStackScreenOptions } from '@/ui';

/**
 * Authed alan — native Stack. Tab'lar `(tabs)` grubunda (her sekmenin kendi Stack'i var);
 * detay/form sayfaları bu seviyede oldukları için üzerine gelir ve alt bar otomatik gizlenir
 * (web'deki ProtectedRoute + RequireFarm karşılığı).
 */
export default function AppLayout() {
  const { t } = useTranslation();
  const stackOptions = useStackScreenOptions();
  const colors = useColors();
  const { isAuthenticated, hasHydrated, user } = useAuth();
  // Hydration bitmeden ve token yokken istek atılmaz (boşuna 401 + refresh rotasyonu olmasın).
  const {
    data: farms,
    isPending: farmsPending,
    isError: farmsError,
    refetch: refetchFarms,
    isRefetching: farmsRefetching,
  } = useFarms({ enabled: hasHydrated && isAuthenticated });

  if (!hasHydrated) return <LoadingView />;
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
      <ErrorView
        title={t('common:status.offlineTitle')}
        description={t('common:status.offlineDescription')}
        onRetry={() => void refetchFarms()}
        retrying={farmsRefetching}
      />
    );
  }

  if (farmsPending) return <LoadingView />;

  if (!farms || farms.length === 0) {
    return <Redirect href="/onboarding" />;
  }

  // Form sayfaları beyaz yüzeydedir: alanlar (gri dolgulu) zeminden ayrışsın.
  const formOptions = {
    presentation: 'modal' as const,
    headerStyle: { backgroundColor: colors.card },
    contentStyle: { backgroundColor: colors.card },
  };

  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="animals/[id]" />
      {/* Formlar alttan açılan native sayfadır (iOS'ta kart, aşağı çekince kapanır). */}
      <Stack.Screen name="animals/new" options={formOptions} />
      <Stack.Screen name="animals/edit/[id]" options={formOptions} />
    </Stack>
  );
}
