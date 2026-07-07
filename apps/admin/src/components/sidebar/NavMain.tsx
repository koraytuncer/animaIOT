import { ROUTES } from '@/routes/paths';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@repo/ui';
import {
    Bell,
    Building2,
    Cpu,
    FlaskConical,
    HardDrive,
    LayoutDashboard,
    LifeBuoy,
    Router,
    ScrollText,
    Settings,
    ShieldCheck,
    Sliders,
    Upload,
    Webhook,
    type LucideIcon,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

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
    label: 'Genel',
    items: [{ title: 'Genel Bakis', url: ROUTES.home, icon: LayoutDashboard }],
  },
  {
    label: 'Operasyon',
    items: [
      { title: 'Cihazlar', url: ROUTES.devices, icon: Cpu },
      { title: "Gateway'ler", url: ROUTES.gateways, icon: Router },
      { title: 'Partnerler', url: ROUTES.partners, icon: Building2 },
      { title: 'Destek', url: ROUTES.tickets, icon: LifeBuoy },
    ],
  },
  {
    label: 'IoT Kontrol Plani',
    items: [
      { title: 'Cihaz Profilleri', url: ROUTES.configProfiles, icon: Sliders },
      { title: 'Firmware', url: ROUTES.firmware, icon: HardDrive },
      { title: 'OTA Guncellemeleri', url: ROUTES.ota, icon: Upload },
      { title: 'Alarm Kurallari', url: ROUTES.alarmRules, icon: Bell },
    ],
  },
  {
    label: 'Yonetim',
    items: [
      { title: 'Ekip & Yetkiler', url: ROUTES.adminUsers, icon: ShieldCheck },
      { title: 'Sistem Ayarlari', url: ROUTES.settings, icon: Settings },
      { title: 'Entegrasyonlar', url: ROUTES.integrations, icon: Webhook },
      { title: 'Aktivite Loglari', url: ROUTES.auditLogs, icon: ScrollText },
    ],
  },
  {
    label: 'Gelistirme',
    items: [
      { title: 'Cihaz Simulatoru', url: ROUTES.simulator, icon: FlaskConical },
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
