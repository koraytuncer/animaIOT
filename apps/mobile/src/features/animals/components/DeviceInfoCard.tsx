import { useTranslation } from 'react-i18next';
import { Row, Section, StatusText, type StatusTone } from '@/ui';
import type { AnimalDevice } from '../types/animalDetailTypes';
import { timeAgo } from '../utils/format';

/** Batarya eşikleri — boşalan pil kırmızıya doğru iner (≤20 kritik, ≤50 uyarı). */
function batteryTone(level: number): StatusTone {
  if (level <= 20) return 'destructive';
  if (level <= 50) return 'warning';
  return 'success';
}

interface DeviceInfoCardProps {
  device: AnimalDevice;
}

/** Hayvana atanmış cihazın özeti — etiket/değer satırları; batarya eşik rengiyle. */
export function DeviceInfoCard({ device }: DeviceInfoCardProps) {
  const { t } = useTranslation('devices');
  // Bozuk/eksik veri ölçeğin dışına taşmasın.
  const battery = Math.max(0, Math.min(100, Math.round(Number(device.battery) || 0)));

  return (
    <Section title={t('deviceInfo')}>
      <Row title={t('deviceCode')} value={device.deviceCode} />
      <Row title={t('battery')} trailing={<StatusText tone={batteryTone(battery)}>{`%${battery}`}</StatusText>} />
      <Row title={t('cover')} value={device.coverStatus === 'closed' ? t('coverClosed') : t('coverOpen')} />
      <Row title={t('lastCommunication')} value={timeAgo(device.lastCommunication)} />
    </Section>
  );
}
