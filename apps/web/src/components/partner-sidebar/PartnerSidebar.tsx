import * as React from 'react';
import { Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@repo/ui';
import { PartnerNavMain } from './PartnerNavMain';
import { PartnerNavUser } from './PartnerNavUser';

export function PartnerSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { t } = useTranslation('partner');
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="data-[slot=sidebar-menu-button]:!p-1.5">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Building2 className="size-5" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">AnimaIOT</span>
                <span className="truncate text-xs text-muted-foreground">{t('appName')}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <PartnerNavMain />
      </SidebarContent>
      <SidebarFooter>
        <PartnerNavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
