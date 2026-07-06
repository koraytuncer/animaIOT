import { ActivityIndicator, View } from 'react-native';
import { Skeleton } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { cn } from '@/lib/utils';

/** Tam ekran yükleme — merkezi spinner. */
export function LoadingScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator size="large" />
    </View>
  );
}

/** Liste ekranları için iskelet placeholder'ları. */
export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Screen>
      <View className="gap-3 px-4 pt-2" style={{ paddingBottom: TAB_BAR_CONTENT_INSET }}>
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4">
            <Skeleton className="h-11 w-11 rounded-2xl" />
            <View className="flex-1 gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

interface ScreenScrollProps {
  children: React.ReactNode;
  className?: string;
  withTabBarInset?: boolean;
}

/** Tab bar alt boşluğu olan scroll içerik sarmalayıcısı. */
export function ScreenScroll({ children, className, withTabBarInset = true }: ScreenScrollProps) {
  return (
    <View
      className={cn('flex-1', className)}
      style={withTabBarInset ? { paddingBottom: TAB_BAR_CONTENT_INSET } : undefined}
    >
      {children}
    </View>
  );
}
