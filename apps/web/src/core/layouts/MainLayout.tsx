import { SidebarAppLayout } from '@repo/ui';
import { FarmSwitchOverlay } from '@/components/common/FarmSwitchOverlay';
import { AppSidebar } from '@/components/sidebar/AppSidebar';
import { SiteHeader } from '@/components/sidebar/SiteHeader';

export function MainLayout() {
  return (
    <SidebarAppLayout
      sidebar={<AppSidebar variant="inset" />}
      header={<SiteHeader />}
      overlay={<FarmSwitchOverlay />}
    />
  );
}
