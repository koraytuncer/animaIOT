import type { CSSProperties } from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarInset, SidebarProvider } from '@repo/ui';
import { FirmaSidebar } from '@/components/firma-sidebar/FirmaSidebar';
import { FirmaSiteHeader } from '@/components/firma-sidebar/FirmaSiteHeader';

export function FirmaLayout() {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as CSSProperties
      }
    >
      <FirmaSidebar variant="inset" />
      <SidebarInset>
        <FirmaSiteHeader />
        <main className="flex flex-1 flex-col overflow-auto">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
