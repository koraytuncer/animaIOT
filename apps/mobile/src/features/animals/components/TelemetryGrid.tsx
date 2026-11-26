import { Alert, AlertTriangleIcon, Frame, Kpi } from 'panelui-native';
import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import {
  ActivityIcon,
  HeartRateIcon,
  OxygenIcon,
  RuminationIcon,
  TemperatureIcon,
  type AppIconProps,
} from '@/lib/icons';
import type { AnimalTelemetry } from '../types/animalDetailTypes';
import { timeAgo } from '../utils/format';
import { getTelemetryAlert, type TelemetryAlert } from '../utils/telemetryThresholds';

interface TelemetryGridProps {
  /** Sunucudan gelen son ölçüm — istemcide değiştirilmez/oynatılmaz. */
  data: AnimalTelemetry;
}

interface Metric {
  key: 'animalActivity' | 'bodyTemperature' | 'heartRate' | 'bloodOxygen' | 'rumination';
  label: string;
  value: string;
  Icon: ComponentType<AppIconProps>;
  alert?: TelemetryAlert;
}

/** İkişerli satırlar — her satır bir `Kpi.Group` (aralarında dikey çizgi). */
function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

/**
 * Son telemetri ölçümleri — PanelUI `Frame` içinde `Kpi` karoları. Değerler ve eşik uyarıları
 * yalnızca sunucunun döndürdüğü gerçek veriye dayanır; ölçümün zamanı başlıkta gösterilir.
 * Eşik aşımında karonun ikonu `bad` tonuna geçer ve açıklama panelin altında `Alert` olarak yazılır.
 */
export function TelemetryGrid({ data }: TelemetryGridProps) {
  const { t } = useTranslation('animals');
  const destructive = useCSSVariable('--color-destructive') as string | undefined;

  const base: Omit<Metric, 'alert'>[] = [
    { key: 'animalActivity', label: t('telemetry.animalActivity'), value: `${data.animalActivity}`, Icon: ActivityIcon },
    { key: 'bodyTemperature', label: t('telemetry.bodyTemperature'), value: `${data.bodyTemperature}°`, Icon: TemperatureIcon },
    { key: 'heartRate', label: t('telemetry.heartRate'), value: `${data.heartRate}`, Icon: HeartRateIcon },
    { key: 'bloodOxygen', label: t('telemetry.bloodOxygen'), value: `%${data.bloodOxygen}`, Icon: OxygenIcon },
    { key: 'rumination', label: t('telemetry.rumination'), value: `%${data.rumination}`, Icon: RuminationIcon },
  ];
  const metrics: Metric[] = base.map((metric) => ({ ...metric, alert: getTelemetryAlert(metric.key, data[metric.key]) }));

  const alerts = metrics.filter((metric) => metric.alert);

  return (
    <View className="gap-3">
      <Frame>
        <Frame.Header>
          <Frame.Title>{t('telemetry.title')}</Frame.Title>
          <Frame.Action>{t('telemetry.updatedAt', { time: timeAgo(data.updatedAt) })}</Frame.Action>
        </Frame.Header>
        <Frame.Panel>
          {chunk(metrics, 2).map((row) => (
            <Frame.Row key={row.map((metric) => metric.key).join('-')}>
              <Kpi.Group orientation="horizontal" className="flex-1">
                {row.map(({ key, label, value, Icon, alert }) => (
                  <Kpi key={key} surface={false} goodDirection="none" accessibilityLabel={`${label}: ${value}`}>
                    <Kpi.Header>
                      <Kpi.Icon tone={alert ? 'bad' : 'neutral'}>
                        {alert ? <AlertTriangleIcon size={16} color={destructive} /> : <Icon size={16} />}
                      </Kpi.Icon>
                      <Kpi.Title>{label}</Kpi.Title>
                    </Kpi.Header>
                    <Kpi.Value>{value}</Kpi.Value>
                  </Kpi>
                ))}
              </Kpi.Group>
            </Frame.Row>
          ))}
        </Frame.Panel>
      </Frame>

      {alerts.map(({ key, label, alert }) => (
        <Alert key={key} variant="destructive">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{label}</Alert.Title>
            <Alert.Description>{alert?.message}</Alert.Description>
          </Alert.Content>
        </Alert>
      ))}
    </View>
  );
}
