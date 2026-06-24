import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, type LucideIcon } from 'lucide-react';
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
  { title: 'Kullanıcılar', url: ROUTES.users, icon: Users },
];

export function NavMain() {
  const { pathname } = useLocation();

  return (
    <SidebarGroup className="mt-8">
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
