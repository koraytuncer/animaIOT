import { Button, Skeleton } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Text, View } from 'react-native';
import { GroupedItem, useColors } from '@/ui';

/** Tam ekran yükleme — platformun kendi göstergesi. */
export function LoadingView() {
  const { t } = useTranslation('common');
  const colors = useColors();

  return (
    <View className="flex-1 items-center justify-center bg-background" accessibilityLabel={t('status.loading')}>
      <ActivityIndicator size="large" color={colors.muted} />
    </View>
  );
}

interface MessageProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionLoading?: boolean;
  alert?: boolean;
}

/** Ortalanmış mesaj bloğu — başlık, açıklama, tek aksiyon. Süs ikonu yok. */
function Message({ title, description, actionLabel, onAction, actionLoading, alert }: MessageProps) {
  return (
    <View
      className="flex-1 items-center justify-center gap-2 px-6 py-16"
      accessibilityRole={alert ? 'alert' : undefined}
    >
      <Text className="text-center text-lg font-semibold text-foreground">{title}</Text>
      {description ? (
        <Text className="text-center text-sm leading-5 text-muted-foreground">{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <View className="pt-3">
          <Button onPress={onAction} loading={actionLoading}>
            {actionLabel}
          </Button>
        </View>
      ) : null}
    </View>
  );
}

interface ErrorViewProps {
  /** Verilmezse genel "yüklenemedi" metni kullanılır. */
  title?: string;
  description?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

/**
 * Veri yüklenemediğinde — "kayıt yok" ya da sonsuz iskelet yerine hatayı açıkça söyler ve
 * tekrar deneme sunar (kırsalda zayıf bağlantı için kritik).
 */
export function ErrorView({ title, description, onRetry, retrying }: ErrorViewProps) {
  const { t } = useTranslation('common');

  return (
    <Message
      alert
      title={title ?? t('status.loadErrorTitle')}
      description={description ?? t('status.loadErrorDescription')}
      actionLabel={onRetry ? t('actions.retry') : undefined}
      onAction={onRetry}
      actionLoading={retrying}
    />
  );
}

interface EmptyViewProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Boş liste — isteğe bağlı birincil aksiyonla. */
export function EmptyView(props: EmptyViewProps) {
  return <Message {...props} />;
}

/** Liste iskeleti — gerçek satırlarla aynı gruplu biçimde (veri gelince sayfa zıplamasın). */
export function ListSkeleton({ count = 5 }: { count?: number }) {
  const { t } = useTranslation('common');

  return (
    <View>
      {Array.from({ length: count }, (_, index) => (
        <GroupedItem key={index} index={index} count={count}>
          <View className="min-h-12 justify-center gap-2 px-4 py-3">
            <Skeleton className="h-4 w-1/2" label={index === 0 ? t('status.loading') : undefined} />
            <Skeleton className="h-3 w-1/3" />
          </View>
        </GroupedItem>
      ))}
    </View>
  );
}
