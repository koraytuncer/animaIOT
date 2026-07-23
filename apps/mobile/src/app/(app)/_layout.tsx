import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';

/**
 * Authed alan — Stack. Tab'lar `(tabs)` grubunda; detay/form sayfalari Stack seviyesinde
 * olduklari icin uzerine kayarak gelir ve alt bar otomatik gizlenir (web'deki ProtectedRoute+RequireFarm karsiligi).
 */
export default function AppLayout() {
  const { isAuthenticated, hasHydrated, user } = useAuth();
  const { data: farms, isLoading: farmsLoading } = useFarms();

  if (!hasHydrated) return null;
  if (!isAuthenticated) return <Redirect href="/login" />;

  const isCorporate = user?.accountType === 'corporate';
  const hasCorporateInfo = !!(user?.taxNumber && user?.companyName);

  if (isCorporate && !hasCorporateInfo) {
    return <Redirect href="/onboarding" />;
  }

  if (farmsLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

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
