import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';
import { Text } from './text';

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastContextValue {
  show: (type: ToastMessage['type'], message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Modül seviyesinde toast referansı — http client gibi React ağacı dışındaki
 * kod (axios interceptor) hook çağıramadığı için bu köprü üzerinden bildirim gönderir.
 */
let toastRef: ToastContextValue['show'] | null = null;

export function notify(type: ToastMessage['type'], message: string) {
  toastRef?.(type, message);
}

const VISIBLE_MS = 2500;
const FADE_MS = 200;

/**
 * Basit toast provider — kök layout'ta mutlak konumlu, dokunuşları geçiren bir görünüm
 * (Modal değil; alttaki ekran toast görünürken de kullanılabilir kalır).
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const idRef = useRef(0);
  const running = useRef<Animated.CompositeAnimation | null>(null);

  const show = useCallback(
    (type: ToastMessage['type'], message: string) => {
      idRef.current += 1;
      const id = idRef.current;
      // Önceki animasyon durdurulur; onun bitiş callback'i yeni toast'ı gizleyemesin diye id karşılaştırılır.
      running.current?.stop();
      setToast({ id, type, message });
      const animation = Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: FADE_MS, useNativeDriver: true }),
        Animated.delay(VISIBLE_MS),
        Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }),
      ]);
      running.current = animation;
      animation.start(({ finished }) => {
        if (finished && idRef.current === id) setToast(null);
      });
    },
    [opacity],
  );

  useEffect(() => {
    toastRef = show;
    return () => {
      if (toastRef === show) toastRef = null;
      running.current?.stop();
    };
  }, [show]);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <View pointerEvents="none" className="absolute inset-x-0 top-0" style={{ paddingTop: insets.top }}>
          <Animated.View style={{ opacity }}>
            <View
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
              className={cn(
                'mx-4 mt-2 rounded-lg px-4 py-3',
                toast.type === 'success' ? 'bg-foreground' : 'bg-destructive',
              )}
            >
              <Text
                className={cn(
                  'text-sm font-medium',
                  toast.type === 'success' ? 'text-background' : 'text-destructive-foreground',
                )}
              >
                {toast.message}
              </Text>
            </View>
          </Animated.View>
        </View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
