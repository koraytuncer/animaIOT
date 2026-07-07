import { BatteryMedium } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, CardContent, Icon, Text } from '@/components/ui';
import { softShadow } from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { AnimalDevice } from '../types/animalDetailTypes';
import { batteryStyle, timeAgo } from '../utils/format';

interface DeviceInfoCardProps {
  device: AnimalDevice;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-2 border-b border-border/50 py-2.5 last:border-b-0">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text className="text-sm font-semibold text-foreground" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function DeviceInfoCard({ device }: DeviceInfoCardProps) {
  const { t } = useTranslation('devices');
  const battery = batteryStyle(device.battery);

  return (
    <Card style={softShadow}>
      <CardContent className="gap-3 p-4">
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-foreground">{t('deviceInfo')}</Text>
          <View className={cn('flex-row items-center gap-1.5', battery.text)}>
            <Icon as={BatteryMedium} size={20} className={battery.text} />
            <Text className="text-xl font-bold" style={{ fontVariant: ['tabular-nums'] }}>
              %{device.battery}
            </Text>
          </View>
        </View>

        <View className="h-1.5 overflow-hidden rounded-full bg-muted">
          <View className={cn('h-full rounded-full', battery.bar)} style={{ width: `${device.battery}%` }} />
        </View>

        <InfoRow label={t('deviceCode')} value={device.deviceCode} />
        <InfoRow
          label={t('cover')}
          value={device.coverStatus === 'closed' ? t('coverClosed') : t('coverOpen')}
        />
        <InfoRow label={t('lastCommunication')} value={timeAgo(device.lastCommunication)} />
      </CardContent>
    </Card>
  );
}
