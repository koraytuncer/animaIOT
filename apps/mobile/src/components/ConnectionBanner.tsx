import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsOnline } from '@/api/network';

/** Sekme çubuğunun yaklaşık yüksekliği — bant çubuğun üstünde durur. */
const TAB_BAR_CLEARANCE = 64;

/**
 * Çevrimdışı bandı — bağlantı yokken ekranın altında, sekme çubuğunun üstünde küçük bir şerit.
 * Dokunuşları engellemez; ekranlar bu sırada kalıcı önbellekteki son bilinen veriyi gösterir.
 */
export function ConnectionBanner() {
  const { t } = useTranslation('common');
  const online = useIsOnline();
  const insets = useSafeAreaInsets();

  // Dış kap hep monte kalır: bant kendi başına kalkınca çıkış animasyonu oynar.
  return (
    <View
      pointerEvents="none"
      className="absolute inset-x-0 items-center px-4"
      style={{ bottom: insets.bottom + TAB_BAR_CLEARANCE }}
    >
      {online ? null : (
        <Animated.View entering={FadeIn} exiting={FadeOut}>
          <View
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            className="rounded-full bg-foreground px-4 py-2"
          >
            <Text className="text-center text-sm font-medium text-background">{t('status.offlineBanner')}</Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}
