import { PortalHost, PortalProvider } from 'panelui-native';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

/**
 * Native modal (`presentation: 'modal'`) olarak açılan ekranlar için portal kapsamı.
 *
 * PanelUI overlay'leri (Select'in seçim sheet'i, BottomSheet, Dialog) kökteki
 * `PanelUIProvider`'ın portal host'una çizilir — o host native modal'ın ALTINDA kalır,
 * bu yüzden modal ekranda açılan bir Select görünmez. Bu sarmalayıcı modalın içine kendi
 * portal host'unu koyar; içerideki overlay'ler modalın içinde, en üstte açılır.
 * Native modal ayrı bir native pencere olduğundan sheet sürükleme jestleri için kendi
 * gesture kökü de gerekir.
 *
 * Not: Toast'lar kökte kalır (modal açıkken onun arkasında görünür).
 */
export function ModalPortalScope({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <PortalProvider>
        {children}
        <PortalHost />
      </PortalProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
