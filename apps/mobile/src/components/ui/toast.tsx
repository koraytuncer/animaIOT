import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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

/** Basit toast provider — sonner'ın RN karşılığı yok, minimal kendi implementasyonumuz. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const idRef = useRef(0);

  const show = useCallback(
    (type: ToastMessage['type'], message: string) => {
      idRef.current += 1;
      setToast({ id: idRef.current, type, message });
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(2500),
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => setToast(null));
    },
    [opacity],
  );

  toastRef = show;

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast && (
        <SafeAreaView style={StyleSheet.absoluteFill} pointerEvents="none" edges={['top']}>
          <Animated.View
            style={{ opacity }}
            className={cn(
              'mx-4 mt-2 rounded-lg px-4 py-3 shadow-lg',
              toast.type === 'success' ? 'bg-foreground' : 'bg-destructive',
            )}
          >
            <Text className="text-sm font-medium text-background">{toast.message}</Text>
          </Animated.View>
        </SafeAreaView>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast, ToastProvider içinde kullanılmalı');
  return ctx;
}
