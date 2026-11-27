import { TurboModuleRegistry } from 'react-native';
import Animated, {
  useAnimatedKeyboard,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Klavyenin üst kenarı ile sheet'in alt aksiyonları arasında bırakılan boşluk.
const KEYBOARD_GAP = 12;

type KeyboardHeightHook = () => SharedValue<number>;

let keyboardHeightHook: KeyboardHeightHook | undefined;

/**
 * Klavye yüksekliği (UI thread'de shared value). PanelUI ile aynı çözüm: native
 * `react-native-keyboard-controller` varsa onu kullanır, yoksa Reanimated'a düşer.
 * Hook seçimi ilk çağrıda bir kez yapılır ki render'lar arasında hook sırası değişmesin.
 */
function resolveKeyboardHeightHook(): KeyboardHeightHook {
  try {
    if (TurboModuleRegistry.get('KeyboardController') !== null) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const controller = require('react-native-keyboard-controller');
      if (typeof controller?.useReanimatedKeyboardAnimation === 'function') {
        return () => controller.useReanimatedKeyboardAnimation().height as SharedValue<number>;
      }
    }
  } catch {
    // Paket yok ya da native tarafı yok — Reanimated yedeğine düş.
  }
  return () => useAnimatedKeyboard().height;
}

function useKeyboardHeight(): SharedValue<number> {
  keyboardHeightHook ??= resolveKeyboardHeightHook();
  return keyboardHeightHook();
}

/**
 * PanelUI `BottomSheet` klavye açıldığında yerinden kalkmaz; klavye sheet'in üstüne biner.
 * Bu boşluk `BottomSheet.Content`'in EN SONUNA konur ve klavye yüksekliği kadar büyür:
 * sheet (başlık, alanlar, aksiyonlar) klavyenin üstüne çıkar, gövde ekrana sığmazsa kayar.
 *
 * Kullanım:
 *   <BottomSheet.Content>
 *     <BottomSheet.Header … /> <BottomSheet.Body>…</BottomSheet.Body> <BottomSheet.Footer>…</BottomSheet.Footer>
 *     <SheetKeyboardSpacer />
 *   </BottomSheet.Content>
 */
export function SheetKeyboardSpacer() {
  const keyboardHeight = useKeyboardHeight();
  const { bottom } = useSafeAreaInsets();
  // Sheet zaten alt güvenli alan kadar iç boşluk bırakıyor (en az 16) — klavye açıkken onu düş.
  const sheetBottomPadding = Math.max(bottom, 16);

  const animatedStyle = useAnimatedStyle(() => {
    // keyboard-controller yüksekliği negatif (öteleme) verir; Reanimated pozitif — ikisini de karşıla.
    const height = Math.abs(keyboardHeight.value);
    return { height: height > 0 ? Math.max(0, height - sheetBottomPadding + KEYBOARD_GAP) : 0 };
  });

  return <Animated.View style={animatedStyle} pointerEvents="none" />;
}
