import type { LucideIcon } from 'lucide-react-native';
import { Info } from 'lucide-react-native';
import { Alert, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon, Text } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { TelemetryAlert } from '../utils/telemetryThresholds';

interface TelemetryMetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  alert?: TelemetryAlert;
}

/** Tek telemetri ölçümü — düz karo; eşik aşımında `destructive` tonuna geçer. */
export function TelemetryMetricCard({ label, value, icon, alert }: TelemetryMetricCardProps) {
  const { t } = useTranslation('animals');

  function showAlert() {
    if (!alert) return;
    Alert.alert(t('alerts.alertTitle'), alert.message);
  }

  return (
    <View
      className={cn('min-w-[46%] flex-1 gap-3 rounded-lg p-4', alert ? 'bg-destructive/10' : 'bg-secondary')}
    >
      <View className="flex-row items-start justify-between">
        <View
          className={cn(
            'h-9 w-9 items-center justify-center rounded-md',
            alert ? 'bg-destructive/10' : 'bg-background',
          )}
        >
          <Icon as={icon} size={18} className={alert ? 'text-destructive' : 'text-foreground'} />
        </View>
        {alert ? (
          <Pressable
            onPress={showAlert}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${t('alerts.alertInfo')}`}
          >
            <Icon as={Info} size={18} className="text-destructive" />
          </Pressable>
        ) : null}
      </View>
      <View accessible accessibilityLabel={`${label}: ${value}`}>
        <Text
          className={cn('text-2xl font-bold', alert ? 'text-destructive' : 'text-foreground')}
          style={{ fontVariant: ['tabular-nums'] }}
        >
          {value}
        </Text>
        <Text className="mt-0.5 text-xs text-muted-foreground">{label}</Text>
      </View>
    </View>
  );
}
