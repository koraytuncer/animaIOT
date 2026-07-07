import type { LucideIcon } from 'lucide-react-native';
import { Info } from 'lucide-react-native';
import { Alert, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, Icon, Text } from '@/components/ui';
import { softShadow } from '@/lib/styles';
import { cn } from '@/lib/utils';
import type { TelemetryAlert } from '../utils/telemetryThresholds';

interface TelemetryMetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  alert?: TelemetryAlert;
}

export function TelemetryMetricCard({ label, value, icon, alert }: TelemetryMetricCardProps) {
  const { t } = useTranslation('animals');

  function showAlert() {
    if (!alert) return;
    Alert.alert(t('alerts.alertTitle'), alert.message);
  }

  return (
    <Card
      style={softShadow}
      className={cn(
        'relative flex-1 min-w-[46%]',
        alert ? 'border-destructive/50 bg-destructive/5' : 'bg-card',
      )}
    >
      <CardContent className="gap-3 p-4">
        <View className="flex-row items-start justify-between">
          <View
            className={cn(
              'h-9 w-9 items-center justify-center rounded-md',
              alert ? 'bg-destructive/10' : 'bg-success/10',
            )}
          >
            <Icon as={icon} size={18} className={alert ? 'text-destructive' : 'text-success'} />
          </View>
          {alert ? (
            <Pressable onPress={showAlert} hitSlop={8} accessibilityLabel={t('alerts.alertInfo')}>
              <Icon as={Info} size={18} className="text-destructive" />
            </Pressable>
          ) : null}
        </View>
        <View>
          <Text
            className={cn('text-2xl font-bold text-foreground', alert && 'text-destructive')}
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {value}
          </Text>
          <Text className="mt-0.5 text-xs text-muted-foreground">{label}</Text>
        </View>
      </CardContent>
    </Card>
  );
}
