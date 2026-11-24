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
 * Alt sekme çubuğu — `bg-secondary` kapsül içinde her sekme kendi kutusunda; aktif sekme
 * `bg-background` kutuyla vurgulanır (segmented control tarzı), etiketsiz.
 * Düz tasarım: gölge yok, ayrışma yalnızca yüzey tonuyla sağlanır.
 */
export function AppTabBar({ state, descriptors, navigation }: AppTabBarProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingBottom: insets.bottom || 12 }} className="items-center bg-background pt-2">
      <View accessibilityRole="tablist" className="flex-row items-center gap-1 rounded-lg bg-secondary p-1.5">
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          // tabBarIcon tanımsız rota sekme çubuğunda gösterilmez.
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
              className={cn(
                'h-12 w-12 items-center justify-center rounded-md',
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
