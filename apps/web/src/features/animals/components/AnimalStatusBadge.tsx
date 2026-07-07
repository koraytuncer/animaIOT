import { ANIMAL_STATUS_SOFT_BADGE, type AnimalStatus } from '@repo/types';
import { SoftStatusBadge } from '@repo/ui';
import { getStatusLabel } from '../utils/labels';

export function AnimalStatusBadge({ status }: { status: AnimalStatus }) {
  return (
    <SoftStatusBadge label={getStatusLabel(status)} style={ANIMAL_STATUS_SOFT_BADGE[status]} />
  );
}
