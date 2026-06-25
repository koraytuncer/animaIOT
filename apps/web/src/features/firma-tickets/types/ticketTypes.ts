import type { TicketStatus, TicketPriority } from '@repo/types';

export interface FirmaTicket {
  _id: string;
  firmaId: string;
  deviceId?: string;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  adminResponse?: string;
  createdAt: string;
}
