import { Frame, Meter } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { InfoRow } from '@/components/InfoRow';
import type { AnimalDevice } from '../types/animalDetailTypes';
import { timeAgo } from '../utils/format';

/** Batarya eşikleri — boşalan bir pil kırmızıya doğru iner (≤20 kritik, ≤50 uyarı). */
const BATTERY_THRESHOLDS = [
  { from: 0, color: 'destructive' as const },
  { from: 21, color: 'warning' as const },
  { from: 51, color: 'success' as const },
];

interface DeviceInfoCardProps {
  device: AnimalDevice;
}

/** Hayvana atanmış cihazın özeti — PanelUI `Frame`: batarya `Meter`'ı + etiket/değer satırları. */
export function DeviceInfoCard({ device }: DeviceInfoCardProps) {
  const { t } = useTranslation('devices');

  return (
    <Frame>
      <Frame.Header>
        <Frame.Title>{t('deviceInfo')}</Frame.Title>
      </Frame.Header>
      <Frame.Panel>
        <Frame.Row>
          <Frame.Content>
            {/* Meter değeri ölçeğe kıstırır; bozuk/eksik veri çubuğu taşırmaz. */}
            <Meter
              value={device.battery}
              label={t('battery')}
              showValueLabel
              thresholds={BATTERY_THRESHOLDS}
            />
          </Frame.Content>
        </Frame.Row>
        <InfoRow label={t('deviceCode')} value={device.deviceCode} />
        <InfoRow label={t('cover')} value={device.coverStatus === 'closed' ? t('coverClosed') : t('coverOpen')} />
        <InfoRow label={t('lastCommunication')} value={timeAgo(device.lastCommunication)} />
      </Frame.Panel>
    </Frame>
  );
}
