import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
  type DimensionValue,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AppBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  /** İlk değer sheet yüksekliğinin üst sınırı olarak kullanılır (ör. '70%'). Varsayılan %85. */
  snapPoints?: (string | number)[];
  scrollable?: boolean;
}

/** '70%' → 0.85 gibi orana; sayı ise piksel oranına çevirir. */
function toMaxHeight(point?: string | number): DimensionValue {
  if (typeof point === 'number') return point;
  if (typeof point === 'string' && point.trim().endsWith('%')) return point.trim() as DimensionValue;
  return '85%';
}

/**
 * Alttan açılan sayfa — çekirdek RN Modal + Animated ile kurulu (gorhom/worklet/gesture
 * bağımlılığı yok, her koşulda güvenilir açılır). `open`/`onOpenChange` ile kontrol edilir.
 */
export function AppBottomSheet({
  open,
  onOpenChange,
  title,
  children,
  snapPoints,
  scrollable = true,
}: AppBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  // Kapanış animasyonu bitene kadar Modal monte kalsın diye ayrı bir "mounted" durumu.
  const [mounted, setMounted] = useState(open);
  const anim = useRef(new Animated.Value(0)).current;
  const sheetHeight = useRef(900);
  const maxHeight = useMemo(() => toMaxHeight(snapPoints?.[0]), [snapPoints]);

  useEffect(() => {
    if (open) {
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
        if (finished) setMounted(false);
      });
    }
    // mounted kasıtlı olarak bağımlılıkta değil — yalnızca open değişince tetiklenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!mounted) return null;

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [sheetHeight.current, 0],
  });
  const backdropOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={() => onOpenChange(false)}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end' }}
      >
        {/* Backdrop — layout/görünürlük className'e bağlı kalmasın diye tamamen style ile. */}
        <AnimatedPressable
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#000',
            opacity: backdropOpacity,
          }}
          onPress={() => onOpenChange(false)}
        />

        <Animated.View
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0) sheetHeight.current = h;
          }}
          style={[
            {
              transform: [{ translateY }],
              maxHeight,
              paddingBottom: insets.bottom + 8,
              backgroundColor: colors.card,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              // Sheet arka plandan ayrışsın diye yukarı yönlü hafif gölge (kart gölgesiyle aynı dil).
              boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.12)',
            },
          ]}
        >
          {/* Sürükleme göstergesi */}
          <View className="items-center pb-1 pt-2.5">
            <View className="h-1 w-10 rounded-full bg-border" />
          </View>

          {title ? (
            <View className="border-b border-border px-5 pb-3 pt-1">
              <Text className="text-lg font-semibold text-foreground">{title}</Text>
            </View>
          ) : null}

          {scrollable ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, paddingTop: title ? 16 : 8 }}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={{ paddingHorizontal: 20, paddingBottom: 8, paddingTop: title ? 16 : 8 }}>
              {children}
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
