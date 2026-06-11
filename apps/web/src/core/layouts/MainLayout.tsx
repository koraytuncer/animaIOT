import type { CSSProperties } from 'react';
import { Outlet } from 'react-router-dom';
import { FarmSwitchOverlay } from '@/components/common/FarmSwitchOverlay';
import { AppSidebar } from '@/components/sidebar/AppSidebar';
import { SiteHeader } from '@/components/sidebar/SiteHeader';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export function MainLayout() {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <main className="flex flex-1 flex-col overflow-auto">
          <Outlet />
        </main>
      </SidebarInset>
      <FarmSwitchOverlay />
    </SidebarProvider>
  );
}
