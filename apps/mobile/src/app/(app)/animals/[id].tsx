import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Card, CardContent, Text } from '@/components/ui';
import { useThemeColors } from '@/lib/colors';
import { useAnimalDetail } from '@/features/animals/hooks/useAnimals';

function TelemetryRow({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <View className="flex-row items-center justify-between border-b border-border/50 py-3">
      <Text className="text-sm text-muted-foreground">{label}</Text>
      <Text className="text-base font-semibold text-foreground">
        {value} {unit}
      </Text>
    </View>
  );
}

export default function AnimalDetailScreen() {
  const { t } = useTranslation('animals');
  const router = useRouter();
  const colors = useThemeColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useAnimalDetail(id);

  if (isLoading || !data) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const { animal, telemetry, device } = data;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="p-4 gap-4">
      <View className="flex-row items-center gap-3">
        <Pressable onPress={() => router.back()} className="p-1">
          <Ionicons name="chevron-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground">{animal.name || animal.earTag}</Text>
      </View>

      <Card>
        <CardContent className="gap-1">
          <Text className="text-sm text-muted-foreground">
            {t('earTag')}: <Text className="text-foreground">{animal.earTag}</Text>
          </Text>
          <Text className="text-sm text-muted-foreground">
            {t('breed')}: <Text className="text-foreground">{animal.breed}</Text>
          </Text>
          <Text className="text-sm text-muted-foreground">
            {t('statusLabel')}: <Text className="text-foreground">{t(`status.${animal.status}`)}</Text>
          </Text>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Text className="mb-2 text-base font-semibold text-foreground">{t('telemetry.chartTitle')}</Text>
          {telemetry ? (
            <View>
              <TelemetryRow label={t('telemetry.bodyTemperature')} value={telemetry.bodyTemperature} unit="°C" />
              <TelemetryRow label={t('telemetry.heartRate')} value={telemetry.heartRate} unit="bpm" />
              <TelemetryRow label={t('telemetry.bloodOxygen')} value={telemetry.bloodOxygen} unit="%" />
              <TelemetryRow label={t('telemetry.animalActivity')} value={telemetry.animalActivity} unit="" />
              <TelemetryRow label={t('telemetry.rumination')} value={telemetry.rumination} unit="" />
            </View>
          ) : (
            <Text className="text-sm text-muted-foreground">{t('telemetry.all')}</Text>
          )}
        </CardContent>
      </Card>

      {device && (
        <Card>
          <CardContent className="gap-1">
            <Text className="mb-1 text-base font-semibold text-foreground">{device.deviceCode}</Text>
            <Text className="text-sm text-muted-foreground">Battery: {device.battery}%</Text>
            <Text className="text-sm text-muted-foreground">Cover: {device.coverStatus}</Text>
          </CardContent>
        </Card>
      )}
    </ScrollView>
  );
}
