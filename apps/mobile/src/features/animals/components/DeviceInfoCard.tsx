import { BatteryMedium } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Icon, Text } from '@/components/ui';
import { InfoRow, ListGroup } from '@/components/widgets';
import { cn } from '@/lib/utils';
import type { AnimalDevice } from '../types/animalDetailTypes';
import { batteryStyle, timeAgo } from '../utils/format';

interface DeviceInfoCardProps {
  device: AnimalDevice;
}

/** Hayvana atanmış cihazın özeti — batarya satırı + etiket/değer satırları (düz grup). */
export function DeviceInfoCard({ device }: DeviceInfoCardProps) {
  const { t } = useTranslation('devices');
  const battery = batteryStyle(device.battery);
  // Bozuk/eksik veri çubuğu taşırmasın.
  const level = Math.min(100, Math.max(0, device.battery));

  return (
    <ListGroup title={t('deviceInfo')} withIcon={false}>
      <View
        accessible
        accessibilityLabel={`${t('battery')}: %${device.battery}`}
        className="gap-2 bg-secondary px-4 py-3"
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-muted-foreground">{t('battery')}</Text>
          <View className="flex-row items-center gap-1.5">
            <Icon as={BatteryMedium} size={18} className={battery.text} />
            <Text className={cn('text-sm font-semibold', battery.text)} style={{ fontVariant: ['tabular-nums'] }}>
              %{device.battery}
            </Text>
          </View>
        </View>
        <View className="h-1.5 overflow-hidden rounded-full bg-border">
          <View className={cn('h-full rounded-full', battery.bar)} style={{ width: `${level}%` }} />
        </View>
      </View>
      <InfoRow label={t('deviceCode')} value={device.deviceCode} />
      <InfoRow label={t('cover')} value={device.coverStatus === 'closed' ? t('coverClosed') : t('coverOpen')} />
      <InfoRow label={t('lastCommunication')} value={timeAgo(device.lastCommunication)} />
    </ListGroup>
  );
}
