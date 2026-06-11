import { Badge } from '@/components/ui/badge';
import type { AnimalStatus } from '../types/animalTypes';

const STATUS_META: Record<AnimalStatus, { label: string; variant: 'default' | 'destructive' | 'secondary' }> = {
  active: { label: 'Aktif', variant: 'default' },
  sick: { label: 'Hasta', variant: 'destructive' },
  sold: { label: 'Satıldı', variant: 'secondary' },
  dead: { label: 'Öldü', variant: 'secondary' },
};

export function AnimalStatusBadge({ status }: { status: AnimalStatus }) {
  const meta = STATUS_META[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
