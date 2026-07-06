import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';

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
 * Yüzen kapsül alt sekme çubuğu — aktif sekme koyu "pill" (ikon + etiket),
 * pasif sekmeler sade ikon. Referanstaki smart-home tab bar tarzı.
 */
export function AppTabBar({ state, descriptors, navigation }: AppTabBarProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingBottom: insets.bottom || 12 }} className="bg-transparent">
      <View
        style={{ boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12)' }}
        className="mx-4 flex-row items-center justify-between rounded-full border border-border bg-card p-1.5"
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          // tabBarIcon tanımsız olan rota (ör. gizli animals/[id]) sekme çubuğunda gösterilmez.
          if (!options.tabBarIcon) return null;

          const focused = state.index === index;
          const iconColor = focused ? colors.primaryForeground : colors.mutedForeground;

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
              className={
                focused
                  ? 'flex-row items-center gap-2 rounded-full bg-primary px-4 py-2.5 active:opacity-90'
                  : 'items-center justify-center rounded-full px-3.5 py-2.5 active:opacity-60'
              }
            >
              {options.tabBarIcon({ focused, color: iconColor, size: 22 })}
              {focused && (
                <Animated.View entering={FadeIn.duration(200)}>
                  <Text
                    numberOfLines={1}
                    style={{ color: colors.primaryForeground }}
                    className="text-sm font-semibold"
                  >
                    {options.title}
                  </Text>
                </Animated.View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
