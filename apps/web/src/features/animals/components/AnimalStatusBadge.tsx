import { Badge } from '@repo/ui';
import { ANIMAL_STATUS_BADGE_VARIANT, type AnimalStatus } from '@repo/types';
import { getStatusLabel } from '../utils/labels';

export function AnimalStatusBadge({ status }: { status: AnimalStatus }) {
  return (
    <Badge variant={ANIMAL_STATUS_BADGE_VARIANT[status]}>{getStatusLabel(status)}</Badge>
  );
}
