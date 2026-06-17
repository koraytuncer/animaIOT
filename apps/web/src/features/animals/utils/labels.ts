export const ANIMAL_TYPE_LABELS: Record<string, string> = {
  buyukbas: 'Büyükbaş',
  kucukbas: 'Küçükbaş',
};

export const GENDER_LABELS: Record<string, string> = {
  male: 'Erkek',
  female: 'Dişi',
};

export const STATUS_BADGE: Record<string, { label: string; className: string }> =
  {
    active: { label: 'Aktif', className: 'bg-green-500 text-white' },
    sick: { label: 'Hasta', className: 'bg-destructive text-white' },
    sold: { label: 'Satıldı', className: 'bg-muted text-muted-foreground' },
    dead: { label: 'Öldü', className: 'bg-muted text-muted-foreground' },
  };
