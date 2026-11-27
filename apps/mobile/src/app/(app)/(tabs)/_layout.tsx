import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useTranslation } from 'react-i18next';
import { useCSSVariable } from 'uniwind';

/**
 * Sekme çubuğunu platformun kendisi çizer (iOS `UITabBar`, Android Material alt çubuk).
 * className/token'lar native çubuğa ulaşmaz; renkler `useCSSVariable` ile değer olarak verilir.
 * İkonlar platformun kendi setidir (iOS SF Symbols, Android Material) — uygulamada ikonun
 * kullanıldığı tek yer burasıdır. Her sekme kendi native Stack'ini taşır (`TabStack`).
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
      <NativeTabs.Trigger name="(home)">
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
