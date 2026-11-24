import { createAppQueryClient } from '@repo/http';
import { focusManager } from '@tanstack/react-query';
import { AppState, Platform, type AppStateStatus } from 'react-native';

/** Ortak React Query varsayılanları (`@repo/http`) — web/admin ile aynı retry ve staleTime. */
export const queryClient = createAppQueryClient();

/**
 * RN'de "pencere odağı" olayı yoktur — uygulama ön plana döndüğünde React Query'ye haber verilir,
 * böylece bayat sorgular arka plandan dönüşte yenilenir ve arka plandayken polling durur.
 */
function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== 'web') {
    focusManager.setFocused(status === 'active');
  }
}

AppState.addEventListener('change', onAppStateChange);
