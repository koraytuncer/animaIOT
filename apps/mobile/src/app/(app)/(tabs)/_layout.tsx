import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useTranslation } from 'react-i18next';
import { useCSSVariable } from 'uniwind';

/**
 * Sekme çubuğu platformun kendisi çizer (iOS `UITabBar`, Android Material alt çubuk) — PanelUI
 * starter şablonundaki desen. className/token'lar native çubuğa ulaşmaz; renkler `useCSSVariable`
 * ile değer olarak verilir ve tema değişince yeniden çözülür. İkonlar platform başına adlandırılır:
 * iOS'ta SF Symbols, Android'de Material.
 */
export default function TabsLayout() {
  const { t } = useTranslation('common');
  const [tint, icon, background, indicator] = useCSSVariable([
    '--color-primary',
    '--color-muted-foreground',
    '--color-card',
    '--color-secondary',
  ]) as (string | undefined)[];

  return (
    <NativeTabs
      tintColor={tint}
      iconColor={icon}
      backgroundColor={background}
      indicatorColor={indicator}
      labelStyle={{ color: icon }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        <NativeTabs.Trigger.Label>{t('nav.home')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="farms">
        <NativeTabs.Trigger.Icon sf={{ default: 'building.2', selected: 'building.2.fill' }} md="agriculture" />
        <NativeTabs.Trigger.Label>{t('nav.farms')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="animals">
        <NativeTabs.Trigger.Icon sf={{ default: 'pawprint', selected: 'pawprint.fill' }} md="pets" />
        <NativeTabs.Trigger.Label>{t('nav.animals')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="devices">
        <NativeTabs.Trigger.Icon sf={{ default: 'cpu', selected: 'cpu.fill' }} md="memory" />
        <NativeTabs.Trigger.Label>{t('nav.devices')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon sf={{ default: 'gearshape', selected: 'gearshape.fill' }} md="settings" />
        <NativeTabs.Trigger.Label>{t('nav.settings')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
