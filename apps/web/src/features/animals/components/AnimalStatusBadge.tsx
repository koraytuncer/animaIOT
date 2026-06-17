import { Badge } from '@/components/ui/badge';
import type { AnimalStatus } from '../types/animalTypes';
import { getStatusLabel } from '../utils/labels';

const STATUS_VARIANT: Record<AnimalStatus, 'default' | 'destructive' | 'secondary'> = {
  active: 'default',
  sick: 'destructive',
  sold: 'secondary',
  dead: 'secondary',
};

export function AnimalStatusBadge({ status }: { status: AnimalStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{getStatusLabel(status)}</Badge>;
}
