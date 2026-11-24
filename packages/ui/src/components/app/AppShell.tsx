import { Suspense, type CSSProperties, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { SidebarInset, SidebarProvider } from '../sidebar';
import { Skeleton } from '../skeleton';
import { Toaster } from '../sonner';
import { TooltipProvider } from '../tooltip';

/**
 * Panellerin (web bireysel, web partner, admin) ortak uygulama iskeleti.
 * Her panel yalnızca kendi kenar çubuğunu, başlığını ve rotalarını verir.
 */

/** Lazy yüklenen sayfa paketi inerken gösterilen iskelet. */
export function RouteFallback() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 lg:p-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

/**
 * Render hatalarında çevrilmiş yedek ekranı gösterir; sayfa değişince kendini sıfırlar.
 * Metinler uygulamanın varsayılan i18n namespace'inden okunur (`errorBoundary.*`, `actions.retry`).
 */
export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <ErrorBoundary
      resetKey={pathname}
      title={t('errorBoundary.title')}
      description={t('errorBoundary.description')}
      retryLabel={t('actions.retry')}
    >
      {children}
    </ErrorBoundary>
  );
}

/** Kök sarmalayıcı: tooltip sağlayıcı + kök hata sınırı + lazy rota yedeği + toast. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      {/* Kök yedek: layout dışındaki (giriş/onboarding) sayfalar ve layout bileşenlerinin kendi hataları */}
      <RouteErrorBoundary>
        <Suspense fallback={<RouteFallback />}>{children}</Suspense>
      </RouteErrorBoundary>
      <Toaster />
    </TooltipProvider>
  );
}

// Tailwind'in boşluk ölçeğine bağlı sidebar/başlık ölçüleri — sidebar bileşeni CSS değişkeni bekler.
const LAYOUT_VARS = {
  '--sidebar-width': 'calc(var(--spacing) * 72)',
  '--header-height': 'calc(var(--spacing) * 12)',
} as CSSProperties;

interface SidebarAppLayoutProps {
  sidebar: ReactNode;
  header: ReactNode;
  /** İçerik alanının üstüne binen ek katman (ör. çiftlik değiştirme göstergesi). */
  overlay?: ReactNode;
}

/** Kenar çubuğu + başlık + sayfa alanı. Sayfa hatası kenar çubuğunu düşürmez. */
export function SidebarAppLayout({ sidebar, header, overlay }: SidebarAppLayoutProps) {
  return (
    <SidebarProvider style={LAYOUT_VARS}>
      {sidebar}
      <SidebarInset>
        {header}
        <main className="flex flex-1 flex-col overflow-auto">
          <RouteErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </RouteErrorBoundary>
        </main>
      </SidebarInset>
      {overlay}
    </SidebarProvider>
  );
}

interface SessionGateProps {
  /** Kalıcı oturum bilgisi depodan okundu mu? Okunmadan yönlendirme yapılmaz. */
  hydrated: boolean;
  authenticated: boolean;
  loginPath: string;
  children: ReactNode;
}

/** Oturum yoksa giriş sayfasına yönlendiren korumalı rota sarmalayıcısı. */
export function SessionGate({ hydrated, authenticated, loginPath, children }: SessionGateProps) {
  if (!hydrated) return null;
  if (!authenticated) return <Navigate to={loginPath} replace />;
  return <>{children}</>;
}
