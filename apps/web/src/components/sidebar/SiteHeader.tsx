import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Separator, SidebarTrigger } from '@repo/ui';
import { ROUTES } from '@/routes/paths';
// import { ThemeToggle } from '@/components/ThemeToggle';

// i18n key'leri ile route eşleştirmesi
const PAGE_TITLE_KEYS: Record<string, string> = {
  [ROUTES.home]: 'nav.home',
  [ROUTES.farms]: 'nav.farms',
  [ROUTES.animals]: 'nav.animals',
  [ROUTES.devices]: 'nav.devices',
};

function resolveTitleKey(pathname: string): string {
  if (PAGE_TITLE_KEYS[pathname]) return PAGE_TITLE_KEYS[pathname];
  const match = Object.entries(PAGE_TITLE_KEYS).find(
    ([path]) => path !== ROUTES.home && pathname.startsWith(path),
  );
  return match?.[1] ?? 'appName';
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const title = t(resolveTitleKey(pathname) as never);

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <h1 className="text-base font-medium">{title}</h1>
        {/* Gece/gündüz modu devre dışı — varsayılan light
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
        */}
      </div>
    </header>
  );
}
