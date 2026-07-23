import { ActivityIndicator, View } from 'react-native';
import { Separator, Skeleton } from '@/components/ui';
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

/** Liste ekranları için iskelet placeholder'ları — gerçek satır (ListRow) düzeniyle aynı. */
export function ListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <Screen>
      <View style={{ paddingBottom: TAB_BAR_CONTENT_INSET }}>
        {Array.from({ length: count }).map((_, i) => (
          <View key={i}>
            <View className="flex-row items-center gap-3 px-4 py-3">
              <Skeleton className="h-10 w-10 rounded-md" />
              <View className="flex-1 gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </View>
            </View>
            {i < count - 1 ? <Separator className="ml-[68px]" /> : null}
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
