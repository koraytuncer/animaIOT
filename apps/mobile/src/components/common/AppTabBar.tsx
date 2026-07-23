import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
 * Yüzen alt sekme çubuğu — açık gri kapsül içinde her sekme kendi yuvarlak kutusunda.
 * Aktif sekme beyaz (bg-background) kutuyla vurgulanır (segmented control tarzı), etiketsiz.
 */
export function AppTabBar({ state, descriptors, navigation }: AppTabBarProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingBottom: insets.bottom || 12 }} className="items-center bg-transparent">
      <View
        style={{ boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)' }}
        className="flex-row items-center gap-1 rounded-2xl border border-border bg-secondary p-1.5"
      >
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
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.title}
              style={focused ? { boxShadow: '0 2px 6px rgba(0, 0, 0, 0.10)' } : undefined}
              className={cn(
                'h-12 w-12 items-center justify-center rounded-xl',
                focused ? 'bg-background' : 'active:bg-accent',
              )}
            >
              {options.tabBarIcon({ focused, color: iconColor, size: 24 })}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
