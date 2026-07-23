import { Tabs } from 'expo-router';
import { Cpu, House, PawPrint, Settings, Warehouse, type LucideIcon } from 'lucide-react-native';
import { type ColorValue } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppTabBar } from '@/components/common/AppTabBar';

// Domain ikonlari — Lucide (proje kurali: tek ikon kutuphanesi). Dashboard kartlariyla ayni set.
function tabIcon(IconCmp: LucideIcon) {
  return ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
    <IconCmp color={color as string} size={size} strokeWidth={focused ? 2.4 : 2} />
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: t('common:nav.home'), tabBarIcon: tabIcon(House) }} />
      <Tabs.Screen name="farms" options={{ title: t('farms:title'), tabBarIcon: tabIcon(Warehouse) }} />
      <Tabs.Screen name="animals" options={{ title: t('animals:title'), tabBarIcon: tabIcon(PawPrint) }} />
      <Tabs.Screen name="devices" options={{ title: t('devices:title'), tabBarIcon: tabIcon(Cpu) }} />
      <Tabs.Screen name="settings" options={{ title: t('auth:settings.title'), tabBarIcon: tabIcon(Settings) }} />
    </Tabs>
  );
}
