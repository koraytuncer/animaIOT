import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { Card, Text } from '@/components/ui';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { cn } from '@/lib/utils';
import { useDevices } from '@/features/devices/hooks/useDevices';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_STYLE: Record<string, string> = {
  online: 'text-success',
  offline: 'text-destructive',
  unknown: 'text-muted-foreground',
};

export default function DevicesScreen() {
  const { t } = useTranslation('devices');
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: devices = [], isLoading } = useDevices(farmId, { enabled: !!farmId });

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Screen>
      <ScreenHeader title={t('title')} />

      <FlatList
        data={devices}
        keyExtractor={(item) => item._id}
        contentContainerClassName="px-4 pb-4 gap-3"
        ListEmptyComponent={<Text className="mt-8 text-center text-muted-foreground">{t('empty')}</Text>}
        renderItem={({ item }) => (
          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 gap-1">
                <Text className="text-base font-semibold text-foreground">{item.deviceCode}</Text>
                <Text className="text-xs text-muted-foreground">
                  {item.firmwareVersion ? `v${item.firmwareVersion}` : '—'}
                </Text>
              </View>
              <Text className={cn('text-sm font-medium', STATUS_STYLE[item.status])}>
                {t(`status.${item.status}`)}
              </Text>
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}
