import type { CSSProperties } from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarInset, SidebarProvider } from '@repo/ui';
import { PartnerSidebar } from '@/components/partner-sidebar/PartnerSidebar';
import { PartnerSiteHeader } from '@/components/partner-sidebar/PartnerSiteHeader';

export function PartnerLayout() {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 72)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as CSSProperties
      }
    >
      <PartnerSidebar variant="inset" />
      <SidebarInset>
        <PartnerSiteHeader />
        <main className="flex flex-1 flex-col overflow-auto">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
