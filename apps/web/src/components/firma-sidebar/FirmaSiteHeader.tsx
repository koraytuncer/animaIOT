import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Separator, SidebarTrigger } from '@repo/ui';
import { FIRMA_ROUTES } from '@/routes/paths';

const TITLE_KEYS: Record<string, string> = {
  [FIRMA_ROUTES.devices]: 'nav.devices',
  [FIRMA_ROUTES.tickets]: 'nav.tickets',
  [FIRMA_ROUTES.settings]: 'nav.account',
};

function resolveTitleKey(pathname: string): string {
  const match = Object.entries(TITLE_KEYS).find(([path]) => pathname.startsWith(path));
  return match?.[1] ?? 'appName';
}

export function FirmaSiteHeader() {
  const { pathname } = useLocation();
  const { t } = useTranslation('firma');
  const title = t(resolveTitleKey(pathname));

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
