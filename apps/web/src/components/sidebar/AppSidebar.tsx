import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar';
import { FarmSwitcher } from './FarmSwitcher';
import { NavMain } from './NavMain';

/**
 * Uygulama kenar çubuğu (shadcn sidebar-07 uyarlaması):
 * üstte çiftlik değiştirici, altında ana menü.
 * Kullanıcı kutusu sidebar'da değil, üst barda (NavUser).
 */
export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <FarmSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
