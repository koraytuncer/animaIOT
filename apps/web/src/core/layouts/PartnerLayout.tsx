import { SidebarAppLayout } from '@repo/ui';
import { PartnerSidebar } from '@/components/partner-sidebar/PartnerSidebar';
import { PartnerSiteHeader } from '@/components/partner-sidebar/PartnerSiteHeader';

export function PartnerLayout() {
  return (
    <SidebarAppLayout sidebar={<PartnerSidebar variant="inset" />} header={<PartnerSiteHeader />} />
  );
}
