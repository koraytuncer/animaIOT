import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';

type TabBarIcon = (props: { focused: boolean; color: string; size: number }) => React.ReactNode;

/** Expo Router'ın tabBar prop'una geçen alt küme — yalnızca kullandığımız alanlar. */
interface AppTabBarProps {
  state: { index: number; routes: Array<{ key: string; name: string }> };
  descriptors: Record<string, { options: { title?: string; tabBarIcon?: TabBarIcon } }>;
  navigation: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
}

/**
 * Düz alt sekme çubuğu — ekranın altına yaslı, üstte hairline ayırıcı (yüzen kart/gölge yok).
 * Aktif sekme `foreground`, pasifler `muted-foreground` tonunda ikon + etiket.
 */
export function AppTabBar({ state, descriptors, navigation }: AppTabBarProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-background" style={{ paddingBottom: insets.bottom }}>
      <View className="h-hairline bg-border" />
      <View accessibilityRole="tablist" className="flex-row px-2 pb-1 pt-2">
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          // tabBarIcon tanımsız olan rota (ör. gizli animals/[id]) sekme çubuğunda gösterilmez.
          if (!options.tabBarIcon) return null;

          const focused = state.index === index;
          const iconColor = focused ? colors.foreground : colors.mutedForeground;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.title}
              className="flex-1 items-center gap-1 py-1 active:opacity-60"
            >
              {options.tabBarIcon({ focused, color: iconColor, size: 22 })}
              <Text
                numberOfLines={1}
                className={cn('text-xs', focused ? 'font-semibold text-foreground' : 'text-muted-foreground')}
              >
                {options.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
