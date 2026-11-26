import type { Badge } from 'panelui-native';
import type { ComponentProps } from 'react';

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

/** Hayvan durumu → PanelUI `Badge` varyantı (semantik renk; ham renk yok). */
export const ANIMAL_STATUS_BADGE: Record<string, BadgeVariant> = {
  active: 'success',
  sick: 'warning',
  dead: 'destructive',
  sold: 'secondary',
};
