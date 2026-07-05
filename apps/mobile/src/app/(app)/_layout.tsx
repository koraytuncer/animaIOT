import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFarms } from '@/features/farms/hooks/useFarms';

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
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('dashboard:title'),
          tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="farms/index"
        options={{
          title: t('farms:title'),
          tabBarIcon: ({ color, size }) => <Ionicons name="business" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="animals/index"
        options={{
          title: t('animals:title'),
          tabBarIcon: ({ color, size }) => <Ionicons name="paw" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="devices/index"
        options={{
          title: t('devices:title'),
          tabBarIcon: ({ color, size }) => <Ionicons name="hardware-chip" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('auth:settings.title'),
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="animals/[id]" options={{ href: null }} />
    </Tabs>
  );
}
