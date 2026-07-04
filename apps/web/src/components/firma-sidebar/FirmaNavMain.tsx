import { NavLink, useLocation } from 'react-router-dom';
import { BellRing, Cpu, LifeBuoy, Settings, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@repo/ui';
import { FIRMA_ROUTES } from '@/routes/paths';

interface NavItem {
  titleKey: string;
  url: string;
  icon: LucideIcon;
}

const items: NavItem[] = [
  { titleKey: 'nav.devices', url: FIRMA_ROUTES.devices, icon: Cpu },
  { titleKey: 'nav.alarmRules', url: FIRMA_ROUTES.alarmRules, icon: BellRing },
  { titleKey: 'nav.tickets', url: FIRMA_ROUTES.tickets, icon: LifeBuoy },
  { titleKey: 'nav.account', url: FIRMA_ROUTES.settings, icon: Settings },
];

export function FirmaNavMain() {
  const { pathname } = useLocation();
  const { t } = useTranslation('firma');

  return (
    <SidebarGroup className="mt-8">
      <SidebarGroupLabel>{t('nav.menu')}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const title = t(item.titleKey);
          return (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.url)}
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
