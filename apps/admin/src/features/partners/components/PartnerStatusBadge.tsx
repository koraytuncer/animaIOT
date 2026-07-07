import { PartnerStatus, PARTNER_STATUS_SOFT_BADGE } from '@repo/types';
import { SoftStatusBadge } from '@repo/ui';
import { PARTNER_STATUS_LABEL } from '@/lib/labels';

export function PartnerStatusBadge({ status }: { status: PartnerStatus }) {
  return (
    <SoftStatusBadge
      label={PARTNER_STATUS_LABEL[status]}
      style={PARTNER_STATUS_SOFT_BADGE[status]}
    />
  );
}
