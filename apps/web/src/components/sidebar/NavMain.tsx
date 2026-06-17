import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Warehouse, Beef, Cpu, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { ROUTES } from '@/routes/paths';

interface NavItem {
  titleKey: string;
  url: string;
  icon: LucideIcon;
}

const items: NavItem[] = [
  { titleKey: 'nav.home', url: ROUTES.home, icon: LayoutDashboard },
  { titleKey: 'nav.farms', url: ROUTES.farms, icon: Warehouse },
  { titleKey: 'nav.animals', url: ROUTES.animals, icon: Beef },
  { titleKey: 'nav.devices', url: ROUTES.devices, icon: Cpu },
];

export function NavMain() {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  return (
    <SidebarGroup className="mt-8">
      <SidebarGroupLabel>{t('nav.menu')}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const title = t(item.titleKey as never);
          return (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                asChild
                isActive={
                  item.url === ROUTES.home ? pathname === ROUTES.home : pathname.startsWith(item.url)
                }
                tooltip={title}
              >
                <NavLink to={item.url}>
                  <item.icon />
                  <span>{title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
