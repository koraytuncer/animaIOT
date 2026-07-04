import type { TicketStatus, TicketPriority } from '@repo/types';

export interface DeviceRef {
  _id: string;
  deviceCode: string;
}

export interface PartnerTicket {
  _id: string;
  partnerId: string;
  deviceId?: DeviceRef | null;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  adminResponse?: string;
  createdAt: string;
}
