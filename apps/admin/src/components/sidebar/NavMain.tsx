import { NavLink, useLocation } from 'react-router-dom';
import {
  Building2,
  Cpu,
  HardDrive,
  LayoutDashboard,
  LifeBuoy,
  // Radio,
  ScrollText,
  Settings,
  ShieldCheck,
  Sliders,
  Webhook,
  type LucideIcon,
} from 'lucide-react';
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

interface NavGroup {
  label: string;
  items: NavItem[];
}

const groups: NavGroup[] = [
  {
    label: 'Menü',
    items: [
      { title: 'Genel Bakış', url: ROUTES.home, icon: LayoutDashboard },
      { title: 'Cihazlar', url: ROUTES.devices, icon: Cpu },
      { title: 'Firmalar', url: ROUTES.firms, icon: Building2 },
      { title: 'Destek', url: ROUTES.tickets, icon: LifeBuoy },
    ],
  },
  {
    label: 'Yönetim & Altyapı',
    items: [
      { title: 'OTA & Firmware', url: ROUTES.firmware, icon: HardDrive },
      { title: 'Profil Yönetimi', url: ROUTES.configProfiles, icon: Sliders },
      // TODO: Gateway modülü aktif edilecek
      // { title: "Gateway'ler", url: ROUTES.gateways, icon: Radio },
      { title: 'Ekip & Yetkiler', url: ROUTES.adminUsers, icon: ShieldCheck },
    ],
  },
  {
    label: 'Sistem',
    items: [
      { title: 'Aktivite Logları', url: ROUTES.auditLogs, icon: ScrollText },
      { title: 'Entegrasyonlar', url: ROUTES.integrations, icon: Webhook },
      { title: 'Sistem Ayarları', url: ROUTES.settings, icon: Settings },
    ],
  },
];

export function NavMain() {
  const { pathname } = useLocation();

  function isActive(url: string) {
    if (url === ROUTES.home) return pathname === ROUTES.home;
    return pathname.startsWith(url);
  }

  return (
    <>
      {groups.map((group, index) => (
        <SidebarGroup key={group.label} className={index === 0 ? 'mt-8' : ''}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarMenu>
            {group.items.map((item) => (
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
      ))}
    </>
  );
}
