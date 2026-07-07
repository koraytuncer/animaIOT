import { AnimalStatus, TicketStatus } from './enums';

/** shadcn Badge variant'ları — status badge bileşenleri için paylaşılan eşleme. */
export type StatusBadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

export const TICKET_STATUS_BADGE_VARIANT: Record<TicketStatus, StatusBadgeVariant> = {
  [TicketStatus.Open]: 'destructive',
  [TicketStatus.InProgress]: 'default',
  [TicketStatus.Resolved]: 'secondary',
  [TicketStatus.Closed]: 'outline',
};

export const ANIMAL_STATUS_BADGE_VARIANT: Record<
  AnimalStatus,
  'default' | 'destructive' | 'secondary'
> = {
  [AnimalStatus.Active]: 'default',
  [AnimalStatus.Sick]: 'destructive',
  [AnimalStatus.Sold]: 'secondary',
  [AnimalStatus.Dead]: 'secondary',
};
