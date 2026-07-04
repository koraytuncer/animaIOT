import type { TicketPriority, TicketStatus } from '@repo/types';

export interface PartnerTicketRef {
  _id: string;
  name: string;
  email: string;
}

export interface DeviceTicketRef {
  _id: string;
  deviceCode: string;
}

export interface AdminTicket {
  _id: string;
  partnerId: PartnerTicketRef;
  deviceId?: DeviceTicketRef;
  subject: string;
  message: string;
  status: TicketStatus;
  priority: TicketPriority;
  adminResponse?: string;
  createdAt: string;
  updatedAt: string;
}
