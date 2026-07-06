import { Cpu } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { FlatList } from 'react-native';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { EmptyState, ListRowCard, ListSkeleton, StatusBadge } from '@/components/widgets';
import { TAB_BAR_CONTENT_INSET } from '@/lib/styles';
import { useDevices } from '@/features/devices/hooks/useDevices';
import { useFarms } from '@/features/farms/hooks/useFarms';
import { useFarmStore } from '@/store/farmStore';

const STATUS_TONE = {
  online: 'success',
  offline: 'destructive',
  unknown: 'muted',
} as const;

export default function DevicesScreen() {
  const { t } = useTranslation('devices');
  const { data: farms } = useFarms();
  const activeFarmId = useFarmStore((s) => s.activeFarmId);
  const farmId = activeFarmId ?? farms?.[0]?._id;
  const { data: devices = [], isLoading } = useDevices(farmId, { enabled: !!farmId });

  if (isLoading) return <ListSkeleton />;

  return (
    <Screen>
      <ScreenHeader title={t('title')} subtitle={t('description')} />

      <FlatList
        data={devices}
        keyExtractor={(item) => item._id}
        contentContainerClassName="gap-3 px-4"
        contentContainerStyle={{ paddingBottom: TAB_BAR_CONTENT_INSET, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState icon={Cpu} title={t('empty')} description={t('emptyDescription')} />
        }
        renderItem={({ item }) => (
          <ListRowCard
            title={item.deviceCode}
            subtitle={item.firmwareVersion ? `v${item.firmwareVersion}` : '—'}
            icon={Cpu}
            iconTintClassName="bg-info/10"
            trailing={
              <StatusBadge
                label={t(`status.${item.status}`)}
                tone={STATUS_TONE[item.status as keyof typeof STATUS_TONE] ?? 'muted'}
              />
            }
          />
        )}
      />
    </Screen>
  );
}
