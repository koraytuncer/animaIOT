import { ImagePlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import type { Animal } from '../types/animalTypes';
import { getAnimalTypeLabel, getGenderLabel, getStatusLabel, STATUS_BADGE } from '../utils/labels';

function InfoRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      {children ?? <span className="text-sm font-semibold">{value}</span>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_BADGE[status] ?? STATUS_BADGE.sold;
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${meta.className}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

export function AnimalInfoCard({ animal }: { animal: Animal }) {
  const { t } = useTranslation('animals');

  const infoRows = [
    { label: t('earTag'), value: animal.earTag },
    { label: t('name'), value: animal.name || '—' },
    { label: t('animalType'), value: getAnimalTypeLabel(animal.animalType) },
    { label: t('breed'), value: animal.breed },
    { label: t('gender'), value: getGenderLabel(animal.gender) },
    {
      label: t('birthDate'),
      value: animal.birthDate
        ? new Date(animal.birthDate).toLocaleDateString('tr-TR')
        : '—',
    },
  ];

  return (
    <Card className="gap-0 overflow-hidden bg-gradient-to-t from-primary/1 to-card py-0">
      <div className="p-5">
        <button
          type="button"
          className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-ring hover:bg-accent/40"
        >
          <ImagePlus className="h-8 w-8" />
          <span className="text-sm font-medium">{t('uploadImage')}</span>
        </button>
      </div>

      <div className="divide-y divide-border/60 px-5 pb-5">
        {infoRows.map((row) => (
          <InfoRow key={row.label} label={row.label} value={row.value} />
        ))}
        <InfoRow label={t('statusLabel')}>
          <StatusBadge status={animal.status} />
        </InfoRow>
      </div>
    </Card>
  );
}
