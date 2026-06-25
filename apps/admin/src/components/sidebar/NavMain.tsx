import { NavLink, useLocation } from 'react-router-dom';
import { Building2, Cpu, LayoutDashboard, LifeBuoy, type LucideIcon } from 'lucide-react';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@repo/ui';
import { ROUTES } from '@/routes/paths';

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

const items: NavItem[] = [
  { title: 'Genel Bakış', url: ROUTES.home, icon: LayoutDashboard },
  { title: 'Cihazlar', url: ROUTES.devices, icon: Cpu },
  { title: 'Firmalar', url: ROUTES.firms, icon: Building2 },
  { title: 'Destek', url: ROUTES.tickets, icon: LifeBuoy },
];

export function NavMain() {
  const { pathname } = useLocation();

  function isActive(url: string) {
    if (url === ROUTES.home) return pathname === ROUTES.home;
    return pathname.startsWith(url);
  }

  return (
    <SidebarGroup className="mt-8">
      <SidebarGroupLabel>Menü</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              asChild
              isActive={isActive(item.url)}
              tooltip={item.title}
            >
              <NavLink to={item.url}>
                <item.icon />
                <span>{item.title}</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
