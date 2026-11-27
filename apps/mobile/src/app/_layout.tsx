// İlk import olmalı: Tailwind/Uniwind hattını ve tema token'larını yükler.
import '../global.css';
import '../i18n';

import { QueryClientProvider } from '@tanstack/react-query';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { PanelUIProvider, PanelUITheme } from 'panelui-native';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { queryClient } from '@/api/queryClient';
import { useColors } from '@/ui';

// İlk temalı kare çizilene kadar açılış ekranı kalsın (tema rengi sıçraması olmasın).
void SplashScreen.preventAutoHideAsync();

// Uygulama yalnızca açık temadır: sistem koyu modda olsa da tema ve işletim sisteminin çizdiği
// her şey (klavye, sekme çubuğu, uyarılar) açıkta sabitlenir. İlk kareden önce uygulanır.
PanelUITheme.setTheme('light');

/**
 * React Navigation kendi tema arka planını her ekranın üstüne boyar; renkler tasarım
 * token'larından (`useColors`) gelir ki native geçişler ve başlıklar aynı paleti kullansın.
 */
function ThemedNavigation() {
  const { background, card, foreground, border, primary } = useColors();

  // Pencerenin kendisi (status bar arkası, geçiş boşlukları) — className oraya ulaşamaz.
  useEffect(() => {
    if (background) void SystemUI.setBackgroundColorAsync(background);
  }, [background]);

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  const navigationTheme = {
    ...DefaultTheme,
    dark: false,
    colors: {
      ...DefaultTheme.colors,
      ...(background ? { background } : null),
      ...(card ? { card } : null),
      ...(foreground ? { text: foreground } : null),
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
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* QueryClientProvider PanelUIProvider'ın DIŞINDA olmalı: sheet/seçiciler PanelUI portal'ına
          çizilir, portal host'u provider'ın içinde kalır — içeride olsaydı sheet'teki useQuery
          "No QueryClient set" hatası verirdi. */}
      <QueryClientProvider client={queryClient}>
        {/* Tek PanelUIProvider: gesture kökü, overlay portal'ı, toast görünümü ve
            (react-native-keyboard-controller kuruluyken) KeyboardProvider. */}
        <PanelUIProvider>
          <ThemedNavigation />
        </PanelUIProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
