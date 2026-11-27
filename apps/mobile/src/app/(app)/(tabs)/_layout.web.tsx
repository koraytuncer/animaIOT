import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { useColors } from '@/ui';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; label: string; icon: IoniconName; iconActive: IoniconName }[] = [
  { name: '(home)', label: 'nav.home', icon: 'home-outline', iconActive: 'home' },
  { name: 'farms', label: 'nav.farms', icon: 'business-outline', iconActive: 'business' },
  { name: 'animals', label: 'nav.animals', icon: 'paw-outline', iconActive: 'paw' },
  { name: 'devices', label: 'nav.devices', icon: 'hardware-chip-outline', iconActive: 'hardware-chip' },
  { name: 'settings', label: 'nav.settings', icon: 'settings-outline', iconActive: 'settings' },
];

/**
 * Yalnızca WEB önizleme: tarayıcıda platform sekme çubuğu yoktur (`NativeTabs` orada üstte bir
 * hap olarak çizilip başlığın üstüne biner). Burada telefondaki yerleşimi taklit eden alt çubuk
 * çizilir; gerçek cihazda `_layout.tsx` (iOS `UITabBar` / Android Material) kullanılır.
 */
export default function TabsLayoutWeb() {
  const { t } = useTranslation('common');
  const colors = useColors();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 72, paddingBottom: 14, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.label),
            tabBarIcon: ({ color, focused }) => (
              // RN 0.88 ColorValue tipi @expo/vector-icons ile uyusmuyor; web'de renk her zaman string
              <Ionicons name={focused ? tab.iconActive : tab.icon} size={22} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
