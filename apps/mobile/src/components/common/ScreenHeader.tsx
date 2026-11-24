import { ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Icon, Text } from '@/components/ui';

/**
 * Ekranlar için tutarlı üst başlık — büyük başlık + opsiyonel alt metin, geri butonu ve sağ aksiyon.
 * Web'deki PageHeader'ın mobil karşılığı.
 */
export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  /** Verilirse başlığın solunda geri butonu gösterilir (detay ekranları). */
  onBack?: () => void;
}) {
  const { t } = useTranslation('common');

  return (
    <View className="flex-row items-center justify-between gap-3 px-4 pb-4 pt-2">
      {onBack ? (
        <Pressable
          onPress={onBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('actions.back')}
          className="h-10 w-10 items-center justify-center rounded-md bg-secondary active:opacity-60"
        >
          <Icon as={ArrowLeft} size={20} className="text-foreground" />
        </Pressable>
      ) : null}
      <View className="flex-1">
        <Text role="heading" className="text-2xl font-bold text-foreground" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-sm text-muted-foreground" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View>{right}</View> : null}
    </View>
  );
}

/** Başlık sağındaki ikon-tek aksiyon butonu — erişilebilir etiket zorunludur. */
export function HeaderIconButton({
  icon,
  label,
  onPress,
  destructive,
}: {
  icon: React.ComponentProps<typeof Icon>['as'];
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-10 w-10 items-center justify-center rounded-md bg-secondary active:opacity-60"
    >
      <Icon as={icon} size={18} className={destructive ? 'text-destructive' : 'text-foreground'} />
    </Pressable>
  );
}
