import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type DimensionValue,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { useThemeColors } from '@/lib/colors';
import { cn } from '@/lib/utils';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Bu mesafeden fazla aşağı çekilirse veya hızlı savrulursa sheet kapanır. */
const DISMISS_DISTANCE = 100;
const DISMISS_VELOCITY = 0.8;
const BACKDROP_OPACITY = 0.5;

interface AppBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  /** İlk değer sheet yüksekliğinin üst sınırı olarak kullanılır (ör. '70%'). Varsayılan %85. */
  snapPoints?: (string | number)[];
  scrollable?: boolean;
  /**
   * Kapanış animasyonu bitip Modal kaldırıldıktan sonra çağrılır. Ardından başka bir
   * Modal/Alert açılacaksa burada açılır — iOS aynı anda iki Modal sunamaz.
   */
  onClosed?: () => void;
}

/** '70%' gibi yüzdeyi ya da piksel değerini maxHeight'e çevirir. */
function toMaxHeight(point?: string | number): DimensionValue {
  if (typeof point === 'number') return point;
  if (typeof point === 'string' && point.trim().endsWith('%')) return point.trim() as DimensionValue;
  return '85%';
}

/**
 * Alttan açılan sayfa — çekirdek RN Modal + Animated ile kurulu (harici bottom-sheet
 * kütüphanesi gerçek cihazda açılmadığı için bilinçli olarak kullanılmıyor).
 * `open`/`onOpenChange` ile kontrol edilir; tutamaçtan aşağı çekilerek kapatılabilir.
 * Düz tasarım: gölge yok, `bg-background` yüzey + `rounded-t-lg`.
 */
export function AppBottomSheet({
  open,
  onOpenChange,
  title,
  children,
  snapPoints,
  scrollable = true,
  onClosed,
}: AppBottomSheetProps) {
  const { t } = useTranslation('common');
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  // Kapanış animasyonu bitene kadar Modal monte kalsın diye ayrı bir "mounted" durumu.
  const [mounted, setMounted] = useState(open);
  const anim = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const sheetHeight = useRef(900);
  const maxHeight = useMemo(() => toMaxHeight(snapPoints?.[0]), [snapPoints]);

  // PanResponder bir kez oluşturulur; güncel callback'e ref üzerinden erişilir (stale closure önlenir).
  const onOpenChangeRef = useRef(onOpenChange);
  const onClosedRef = useRef(onClosed);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
    onClosedRef.current = onClosed;
  }, [onOpenChange, onClosed]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_e, g) => dragY.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_e, g) => {
        if (g.dy > DISMISS_DISTANCE || g.vy > DISMISS_VELOCITY) {
          onOpenChangeRef.current(false);
          return;
        }
        Animated.spring(dragY, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragY, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
      },
    }),
  ).current;

  useEffect(() => {
    if (open) {
      dragY.setValue(0);
      setMounted(true);
      Animated.timing(anim, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (mounted) {
      Animated.timing(anim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) return;
        setMounted(false);
        onClosedRef.current?.();
      });
    }
    // mounted kasıtlı olarak bağımlılıkta değil — yalnızca open değişince tetiklenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!mounted) return null;

  const translateY = Animated.add(
    anim.interpolate({ inputRange: [0, 1], outputRange: [sheetHeight.current, 0] }),
    dragY,
  );
  const backdropOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, BACKDROP_OPACITY] });

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={() => onOpenChange(false)}>
      {/*
        Animated bileşenlerde (backdrop + kayan kap) konum/görünürlük bilinçli olarak yalnızca `style`
        ile verilir — sheet'in açılması className çözümlemesine bağlı kalmaz. Görsel yüzey (renk,
        radius) içteki düz View'da token sınıflarıyla tanımlanır.
      */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end' }}
      >
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={t('actions.close')}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity: backdropOpacity }]}
          onPress={() => onOpenChange(false)}
        />

        <Animated.View
          accessibilityViewIsModal
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0) sheetHeight.current = h;
          }}
          style={{ transform: [{ translateY }], maxHeight }}
        >
          <View className="shrink overflow-hidden rounded-t-lg bg-background" style={{ paddingBottom: insets.bottom + 8 }}>
            {/* Sürükleme alanı — tutamaç + başlık; içerik kaydırması ile çakışmasın diye yalnız burada. */}
            <View {...panResponder.panHandlers}>
              <View className="items-center pb-1 pt-2.5">
                <View className="h-1 w-10 rounded-full bg-border" />
              </View>
              {title ? (
                <View className="px-5 pb-3 pt-1">
                  <Text role="heading" className="text-lg font-semibold text-foreground">
                    {title}
                  </Text>
                </View>
              ) : null}
            </View>
            {title ? <View className="h-hairline bg-border" /> : null}

            {scrollable ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerClassName={cn('px-5 pb-2', title ? 'pt-4' : 'pt-2')}
              >
                {children}
              </ScrollView>
            ) : (
              <View className={cn('px-5 pb-2', title ? 'pt-4' : 'pt-2')}>{children}</View>
            )}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
