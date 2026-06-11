import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Warehouse, Beef, Cpu, LineChart, type LucideIcon } from 'lucide-react';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { ROUTES } from '@/routes/paths';

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

const items: NavItem[] = [
  { title: 'Ana Sayfa', url: ROUTES.home, icon: LayoutDashboard },
  { title: 'Çiftlikler', url: ROUTES.farms, icon: Warehouse },
  { title: 'Hayvanlar', url: ROUTES.animals, icon: Beef },
  { title: 'Cihazlar', url: ROUTES.devices, icon: Cpu },
  { title: 'Telemetri', url: ROUTES.telemetry, icon: LineChart },
];

export function NavMain() {
  const { pathname } = useLocation();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Menü</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              asChild
              isActive={
                item.url === ROUTES.home ? pathname === ROUTES.home : pathname.startsWith(item.url)
              }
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
