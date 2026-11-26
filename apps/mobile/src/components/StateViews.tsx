import { Button, EmptyState, Item, Skeleton, Spinner } from 'panelui-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { OfflineIcon } from '@/lib/icons';

/** Tam ekran yükleme — PanelUI `Spinner`. */
export function LoadingView() {
  const { t } = useTranslation('common');

  return (
    <View className="flex-1 items-center justify-center">
      <Spinner size="lg" label={t('status.loading')} />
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
 * tekrar deneme sunar (kırsalda zayıf bağlantı için kritik). PanelUI `EmptyState` + `Button`.
 */
export function ErrorView({ title, description, onRetry, retrying }: ErrorViewProps) {
  const { t } = useTranslation('common');

  return (
    <EmptyState accessibilityRole="alert">
      <EmptyState.Header>
        <EmptyState.Media variant="icon">
          <OfflineIcon tone="muted-foreground" />
        </EmptyState.Media>
        <EmptyState.Title>{title ?? t('status.loadErrorTitle')}</EmptyState.Title>
        <EmptyState.Description>{description ?? t('status.loadErrorDescription')}</EmptyState.Description>
      </EmptyState.Header>
      {onRetry ? (
        <EmptyState.Content>
          <Button onPress={onRetry} loading={retrying}>
            {t('actions.retry')}
          </Button>
        </EmptyState.Content>
      ) : null}
    </EmptyState>
  );
}

interface EmptyViewProps {
  icon: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Boş liste — PanelUI `EmptyState`; isteğe bağlı birincil aksiyonla. */
export function EmptyView({ icon, title, description, actionLabel, onAction }: EmptyViewProps) {
  return (
    <EmptyState>
      <EmptyState.Header>
        <EmptyState.Media variant="icon">{icon}</EmptyState.Media>
        <EmptyState.Title>{title}</EmptyState.Title>
        {description ? <EmptyState.Description>{description}</EmptyState.Description> : null}
      </EmptyState.Header>
      {actionLabel && onAction ? (
        <EmptyState.Content>
          <Button onPress={onAction}>{actionLabel}</Button>
        </EmptyState.Content>
      ) : null}
    </EmptyState>
  );
}

/** Liste iskeleti — gerçek `Item` satırlarıyla aynı biçimde (veri gelince sayfa zıplamasın). */
export function ListSkeleton({ count = 5 }: { count?: number }) {
  const { t } = useTranslation('common');

  return (
    <Item.Group className="gap-2">
      {Array.from({ length: count }, (_, index) => (
        <Item key={index} variant="outline">
          <Item.Media>
            <Skeleton
              className="h-10 w-10 rounded-lg"
              label={index === 0 ? t('status.loading') : undefined}
            />
          </Item.Media>
          <Item.Content className="gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </Item.Content>
        </Item>
      ))}
    </Item.Group>
  );
}
