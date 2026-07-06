import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/lib/utils';

/**
 * Tüm sekme ekranları için ortak kök sarmalayıcı — üst güvenli alan (status bar/notch)
 * boşluğunu ekler ve arka planı verir. headerShown:false olduğu için gerekli.
 */
export function Screen({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <SafeAreaView edges={['top']} className={cn('flex-1 bg-background', className)}>
      {children}
    </SafeAreaView>
  );
}
