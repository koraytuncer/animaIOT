import { CloudSun, Sunrise, Sunset } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Card, Icon, Separator, Text } from '@/components/ui';
import { FarmSwitcher } from '@/features/farms/components/FarmSwitcher';

// Mock hava verisi — hava durumu API'sı bağlanınca gerçek veriyle değiştirilecek.
// Birimler SI/evrensel kısaltma olduğu için i18n gerektirmez; etiketler i18n'den gelir.
const MOCK_WEATHER = {
  temp: 24,
  humidity: '40%',
  precipitation: '5.1 mm',
  pressure: '1013 hPa',
  wind: '23 m/s',
  sunrise: '05:25',
  sunset: '20:04',
};

/**
 * Ana sayfa hava durumu kartı — başlığı aktif çiftlik seçicisidir (dokununca sheet açılır).
 * Referans yerleşim: üstte çiftlik, ortada büyük sıcaklık, altta 4 mini metrik + gündoğumu/batımı.
 */
export function WeatherCard() {
  const { t } = useTranslation('dashboard');

  const stats = [
    { label: t('weather.humidity'), value: MOCK_WEATHER.humidity },
    { label: t('weather.precipitation'), value: MOCK_WEATHER.precipitation },
    { label: t('weather.pressure'), value: MOCK_WEATHER.pressure },
    { label: t('weather.wind'), value: MOCK_WEATHER.wind },
  ];

  return (
    <Card className="gap-3 p-4">
      <FarmSwitcher variant="inline" />
      <Separator />

      <View className="flex-row items-center justify-between px-1">
        <Text className="text-5xl font-bold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
          +{MOCK_WEATHER.temp}°
        </Text>
        <Icon as={CloudSun} size={44} className="text-warning" />
      </View>

      <View className="flex-row justify-between px-1">
        {stats.map((item) => (
          <View key={item.label} className="items-center gap-0.5">
            <Text className="text-sm font-semibold text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
              {item.value}
            </Text>
            <Text className="text-xs text-muted-foreground">{item.label}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row items-center gap-3 px-1">
        <View className="flex-row items-center gap-1.5">
          <Icon as={Sunrise} size={16} className="text-warning" />
          <Text className="text-xs text-muted-foreground">
            {t('weather.sunrise')} {MOCK_WEATHER.sunrise}
          </Text>
        </View>
        <View className="h-px flex-1 bg-border" />
        <View className="flex-row items-center gap-1.5">
          <Icon as={Sunset} size={16} className="text-info" />
          <Text className="text-xs text-muted-foreground">
            {t('weather.sunset')} {MOCK_WEATHER.sunset}
          </Text>
        </View>
      </View>
    </Card>
  );
}
