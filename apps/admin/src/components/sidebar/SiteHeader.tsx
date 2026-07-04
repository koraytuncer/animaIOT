import { ROUTES } from '@/routes/paths';
import { Separator, SidebarTrigger } from '@repo/ui';
import { useLocation } from 'react-router-dom';

// Route → başlık eşleştirmesi
const PAGE_TITLES: Record<string, string> = {
  [ROUTES.home]: 'Genel Bakış',
  [ROUTES.partners]: 'Partnerler',
  [ROUTES.devices]: 'Cihazlar',
  [ROUTES.tickets]: 'Destek Talepleri',
  [ROUTES.account]: 'Hesabım',
  [ROUTES.firmware]: 'OTA & Firmware',
  [ROUTES.auditLogs]: 'Aktivite Logları',
  [ROUTES.gateways]: "Gateway'ler",
  [ROUTES.adminUsers]: 'Ekip & Yetkiler',
  [ROUTES.integrations]: 'Entegrasyonlar',
  [ROUTES.settings]: 'Sistem Ayarları',
};

function resolveTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const match = Object.entries(PAGE_TITLES).find(
    ([path]) => path !== ROUTES.home && pathname.startsWith(path),
  );
  return match?.[1] ?? 'HeyeIO Admin';
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const title = resolveTitle(pathname);

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <h1 className="text-base font-medium">{title}</h1>
      </div>
    </header>
  );
}
