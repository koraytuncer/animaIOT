import type { StatusTone } from '@/ui';

/** Hayvan durumu → durum tonu (semantik renk; ham renk yok). */
export const ANIMAL_STATUS_TONE: Record<string, StatusTone> = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'muted',
};
