import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';
import { Skeleton } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { useThemeColors } from '@/lib/colors';
import { ListSeparator } from './ListRow';

/** Tam ekran yükleme — merkezi spinner. */
export function LoadingScreen() {
  const { t } = useTranslation('common');
  const colors = useThemeColors();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={t('status.loading')}
      className="flex-1 items-center justify-center bg-background"
    >
      <ActivityIndicator size="large" color={colors.mutedForeground} />
    </View>
  );
}

/** Liste ekranları için iskelet — gerçek satırlarla aynı düz grup görünümü. */
export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Screen>
      <View className="px-4 pt-16">
        <View className="overflow-hidden rounded-lg bg-secondary">
          {Array.from({ length: count }).map((_, i) => (
            <Fragment key={i}>
              {i > 0 ? <ListSeparator /> : null}
              <View className="flex-row items-center gap-3 px-4 py-3">
                <Skeleton className="h-10 w-10 rounded-md bg-border" />
                <View className="flex-1 gap-2">
                  <Skeleton className="h-4 w-2/3 bg-border" />
                  <Skeleton className="h-3 w-1/2 bg-border" />
                </View>
              </View>
            </Fragment>
          ))}
        </View>
      </View>
    </Screen>
  );
}
