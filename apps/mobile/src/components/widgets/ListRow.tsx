import { ChevronRight, Ellipsis } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Children, Fragment } from 'react';
import { Pressable, View, type PressableProps } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';

export type RowPosition = 'single' | 'first' | 'middle' | 'last';

/** FlatList'te satırın grup içindeki yerini hesaplar (köşe yuvarlama için). */
export function rowPosition(index: number, length: number): RowPosition {
  if (length <= 1) return 'single';
  if (index === 0) return 'first';
  if (index === length - 1) return 'last';
  return 'middle';
}

const positionClass: Record<RowPosition, string> = {
  single: 'rounded-lg',
  first: 'rounded-t-lg',
  middle: '',
  last: 'rounded-b-lg',
};

/** İkon rozetli satırlarda ayırıcı metinle hizalanır (16 padding + 40 rozet + 12 boşluk). */
const INSET_WITH_ICON = 'ml-[68px]';
const INSET_PLAIN = 'ml-4';

/** Satırlar arası inset hairline — yüzey rengi üzerinde çizilir, sol kenara değmez. */
export function ListSeparator({ withIcon = true }: { withIcon?: boolean }) {
  return (
    <View className="bg-secondary">
      <View className={cn('h-hairline bg-border', withIcon ? INSET_WITH_ICON : INSET_PLAIN)} />
    </View>
  );
}

interface ListRowProps extends Omit<PressableProps, 'children'> {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  /** İkon rozetinin dolgusu (ör. `bg-success/10`). */
  iconTintClassName?: string;
  iconClassName?: string;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  /** Grup içindeki konum; FlatList dışında `ListGroup` içinde kullanılıyorsa verilmez. */
  position?: RowPosition;
  className?: string;
}

/**
 * Düz liste satırı — `bg-secondary` yüzey üzerinde ikon rozeti, başlık/alt başlık, sağ içerik.
 * Gölge ve çerçeve yok; satırlar `ListSeparator` ile ayrılır.
 */
export function ListRow({
  title,
  subtitle,
  icon,
  iconTintClassName = 'bg-background',
  iconClassName = 'text-foreground',
  trailing,
  showChevron = false,
  position,
  className,
  ...props
}: ListRowProps) {
  const main = (
    <>
      {icon ? (
        <View className={cn('h-10 w-10 items-center justify-center rounded-md', iconTintClassName)}>
          <Icon as={icon} size={20} className={iconClassName} />
        </View>
      ) : null}
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </>
  );

  // Basılabilir alan yalnızca ikon + metindir; sağdaki içerik (rozet, "diğer" butonu) kardeş
  // öğe olarak kalır — iç içe Pressable olmaz, ekran okuyucu ikisine de ayrı ayrı erişir.
  return (
    <View
      className={cn(
        'flex-row items-center gap-3 bg-secondary px-4 py-3',
        position ? positionClass[position] : null,
        className,
      )}
    >
      {props.onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
          className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-60"
          {...props}
        >
          {main}
        </Pressable>
      ) : (
        main
      )}
      {trailing}
      {showChevron ? <Icon as={ChevronRight} size={18} className="text-muted-foreground" /> : null}
    </View>
  );
}

interface ListGroupProps {
  /** Grubun üstünde küçük bölüm başlığı (native ayarlar ekranı dili). */
  title?: string;
  children: React.ReactNode;
  /** Satırlarda ikon rozeti yoksa ayırıcı sol kenara daha yakın başlar. */
  withIcon?: boolean;
  className?: string;
}

/** Statik satır grubu — tek `bg-secondary` yüzey, satırlar arasında inset hairline. */
export function ListGroup({ title, children, withIcon = true, className }: ListGroupProps) {
  const rows = Children.toArray(children).filter(Boolean);

  return (
    <View className={cn('gap-2', className)}>
      {title ? (
        <Text className="px-4 text-xs font-medium uppercase text-muted-foreground">{title}</Text>
      ) : null}
      <View className="overflow-hidden rounded-lg bg-secondary">
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <ListSeparator withIcon={withIcon} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

interface InfoRowProps {
  label: string;
  value?: string;
  /** Değer yerine özel içerik (ör. durum rozeti). */
  children?: React.ReactNode;
}

/** Etiket–değer satırı (detay ekranları); `ListGroup withIcon={false}` içinde kullanılır. */
export function InfoRow({ label, value, children }: InfoRowProps) {
  return (
    <View className="flex-row items-center justify-between gap-4 bg-secondary px-4 py-3">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      {children ?? (
        <Text className="flex-shrink text-right text-sm font-medium text-foreground" numberOfLines={1}>
          {value || '—'}
        </Text>
      )}
    </View>
  );
}

/** Satır sonundaki "diğer işlemler" butonu — `ActionSheet` açar; erişilebilir etiket zorunlu. */
export function RowMoreButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-9 w-9 items-center justify-center rounded-md active:opacity-60"
    >
      <Icon as={Ellipsis} size={18} className="text-muted-foreground" />
    </Pressable>
  );
}
