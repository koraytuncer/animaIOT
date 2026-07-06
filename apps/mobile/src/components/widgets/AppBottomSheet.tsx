import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';

interface AppBottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  /** Varsayılan: %85 ekran yüksekliği */
  snapPoints?: (string | number)[];
  scrollable?: boolean;
}

/**
 * @gorhom/bottom-sheet sarmalayıcısı — NativeLaunch tarzı alttan açılan sayfalar.
 * `open` / `onOpenChange` ile kontrol edilir (Modal API'sine benzer).
 */
export function AppBottomSheet({
  open,
  onOpenChange,
  title,
  children,
  snapPoints,
  scrollable = true,
}: AppBottomSheetProps) {
  const ref = useRef<BottomSheetModal>(null);
  const colors = useThemeColors();
  const points = useMemo(() => snapPoints ?? ['85%'], [snapPoints]);

  useEffect(() => {
    if (open) ref.current?.present();
    else ref.current?.dismiss();
  }, [open]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.45} />
    ),
    [],
  );

  const handleChange = useCallback(
    (index: number) => {
      if (index < 0) onOpenChange(false);
    },
    [onOpenChange],
  );

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={points}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onChange={handleChange}
      backgroundStyle={{ backgroundColor: colors.card }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 40 }}
    >
      {title ? (
        <View className="border-b border-border px-5 pb-3 pt-1">
          <Text className="text-lg font-semibold text-foreground">{title}</Text>
        </View>
      ) : null}
      {scrollable ? (
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, paddingTop: title ? 16 : 8 }}
        >
          {children}
        </BottomSheetScrollView>
      ) : (
        <BottomSheetView style={{ paddingHorizontal: 20, paddingBottom: 24, paddingTop: title ? 16 : 8 }}>
          {children}
        </BottomSheetView>
      )}
    </BottomSheetModal>
  );
}
