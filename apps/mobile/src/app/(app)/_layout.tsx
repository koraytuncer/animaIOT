import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, View, type ColorValue } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppTabBar } from '@/components/common/AppTabBar';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';

// Domain'e uygun premium ikonlar (MaterialCommunityIcons).
type MciName = keyof typeof MaterialCommunityIcons.glyphMap;
function tabIcon(name: MciName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <MaterialCommunityIcons name={name} size={size} color={color} />
  );
}

/** Bireysel/kurumsal auth durumu + çiftlik/şirket-profil kontrolü — web'deki ProtectedRoute+RequireFarm karşılığı. */
export default function AppLayout() {
  const { t } = useTranslation();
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
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('common:nav.home'),
          tabBarIcon: tabIcon('view-dashboard'),
        }}
      />
      <Tabs.Screen
        name="farms/index"
        options={{
          title: t('farms:title'),
          tabBarIcon: tabIcon('barn'),
        }}
      />
      <Tabs.Screen
        name="animals/index"
        options={{
          title: t('animals:title'),
          tabBarIcon: tabIcon('cow'),
        }}
      />
      <Tabs.Screen
        name="devices/index"
        options={{
          title: t('devices:title'),
          tabBarIcon: tabIcon('chip'),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('auth:settings.title'),
          tabBarIcon: tabIcon('account-cog'),
        }}
      />
      <Tabs.Screen name="animals/[id]" options={{ href: null }} />
    </Tabs>
  );
}
