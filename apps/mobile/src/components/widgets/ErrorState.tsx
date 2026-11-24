import { CloudOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  /** Verilmezse genel "yüklenemedi" metni kullanılır. */
  title?: string;
  description?: string;
  onRetry?: () => void;
  retrying?: boolean;
  /** Tam ekran kullanımda dikeyde ortalar ve arka planı verir. */
  fullScreen?: boolean;
  className?: string;
}

/**
 * Veri yüklenemediğinde gösterilen durum — "kayıt yok" boş durumu ya da sonsuz iskelet
 * yerine hatayı açıkça söyler ve tekrar deneme sunar (kırsalda zayıf bağlantı için kritik).
 */
export function ErrorState({ title, description, onRetry, retrying, fullScreen, className }: ErrorStateProps) {
  const { t } = useTranslation('common');

  return (
    <View
      accessibilityRole="alert"
      className={cn('items-center px-6 py-16', fullScreen && 'flex-1 justify-center bg-background', className)}
    >
      <View className="mb-5 h-16 w-16 items-center justify-center rounded-md bg-secondary">
        <Icon as={CloudOff} size={28} className="text-muted-foreground" />
      </View>
      <Text className="text-center text-lg font-semibold text-foreground">{title ?? t('status.loadErrorTitle')}</Text>
      <Text className="mt-2 max-w-xs text-center text-sm leading-5 text-muted-foreground">
        {description ?? t('status.loadErrorDescription')}
      </Text>
      {onRetry ? (
        <Button onPress={onRetry} loading={retrying} className="mt-6 min-w-[160px]">
          {t('actions.retry')}
        </Button>
      ) : null}
    </View>
  );
}
