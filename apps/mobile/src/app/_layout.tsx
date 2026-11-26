// İlk import olmalı: Tailwind/Uniwind hattını ve tema token'larını yükler.
import '../global.css';
import '../i18n';

import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { PanelUIProvider, useThemeMode } from 'panelui-native';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useCSSVariable } from 'uniwind';
import { queryClient } from '@/api/queryClient';

// İlk temalı kare çizilene kadar açılış ekranı kalsın (tema rengi sıçraması olmasın).
void SplashScreen.preventAutoHideAsync();

/**
 * React Navigation kendi tema arka planını her ekranın üstüne boyar; tema canlı token'lardan
 * (`useCSSVariable`) kurulur ki sayfa PanelUI temasını izlesin — PanelUI starter şablonundaki desen.
 */
function ThemedNavigation() {
  const { mode } = useThemeMode();
  const [background, card, text, border, primary] = useCSSVariable([
    '--color-background',
    '--color-card',
    '--color-foreground',
    '--color-border',
    '--color-primary',
  ]) as (string | undefined)[];

  // Pencerenin kendisi (status bar arkası, geçiş boşlukları) — className oraya ulaşamaz.
  useEffect(() => {
    if (background) void SystemUI.setBackgroundColorAsync(background);
  }, [background]);

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    dark: mode === 'dark',
    colors: {
      ...base.colors,
      ...(background ? { background } : null),
      ...(card ? { card } : null),
      ...(text ? { text } : null),
      ...(border ? { border } : null),
      ...(primary ? { primary, notification: primary } : null),
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(app)" />
      </Stack>
      {/* style="auto" değil: o işletim sisteminin görünümünü okur, PanelUI temasını değil. */}
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* Tek PanelUIProvider: gesture kökü, temalı arka plan, overlay portal'ı ve toast görünümü. */}
      <PanelUIProvider>
        <QueryClientProvider client={queryClient}>
          <ThemedNavigation />
        </QueryClientProvider>
      </PanelUIProvider>
    </SafeAreaProvider>
  );
}
