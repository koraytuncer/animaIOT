import { Frame, Text } from 'panelui-native';
import { useTranslation } from 'react-i18next';
import { SunriseGlyph, SunsetGlyph, WeatherIcon } from '@/lib/icons';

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
 * Ana sayfa hava durumu kartı (MOCK) — PanelUI `Frame`: başlıkta kart adı, panelde sıcaklık satırı,
 * ölçüm satırları ve gün doğumu/batımı. Aktif çiftlik seçici kartın üstünde ayrı durur (FarmSwitcher).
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
    <Frame>
      <Frame.Header>
        <Frame.Title>{t('weather.title')}</Frame.Title>
      </Frame.Header>
      <Frame.Panel>
        <Frame.Row>
          <Frame.Content>
            <Text size="3xl" weight="bold" style={{ fontVariant: ['tabular-nums'] }}>
              +{MOCK_WEATHER.temp}°
            </Text>
          </Frame.Content>
          <Frame.Actions>
            <WeatherIcon size={36} tone="warning" />
          </Frame.Actions>
        </Frame.Row>
        {stats.map((item) => (
          <Frame.Row key={item.label}>
            <Frame.Content>
              <Frame.Title>{item.label}</Frame.Title>
            </Frame.Content>
            <Frame.Actions>
              <Text size="sm" weight="medium" style={{ fontVariant: ['tabular-nums'] }}>
                {item.value}
              </Text>
            </Frame.Actions>
          </Frame.Row>
        ))}
        <Frame.Row>
          <Frame.Media>
            <SunriseGlyph size={16} tone="warning" />
          </Frame.Media>
          <Frame.Content>
            <Frame.Title>{t('weather.sunrise')}</Frame.Title>
          </Frame.Content>
          <Frame.Actions>
            <Text size="sm" weight="medium">
              {MOCK_WEATHER.sunrise}
            </Text>
          </Frame.Actions>
        </Frame.Row>
        <Frame.Row>
          <Frame.Media>
            <SunsetGlyph size={16} tone="info" />
          </Frame.Media>
          <Frame.Content>
            <Frame.Title>{t('weather.sunset')}</Frame.Title>
          </Frame.Content>
          <Frame.Actions>
            <Text size="sm" weight="medium">
              {MOCK_WEATHER.sunset}
            </Text>
          </Frame.Actions>
        </Frame.Row>
      </Frame.Panel>
    </Frame>
  );
}
