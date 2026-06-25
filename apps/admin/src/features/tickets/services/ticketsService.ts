import { http } from '@/core/api/http';
import type { AdminTicket } from '../types/ticketTypes';
import type { TicketRespondInput } from '../schemas/ticketSchema';

export const ticketsService = {
  getAll: async (signal?: AbortSignal): Promise<AdminTicket[]> => {
    const { data } = await http.get<AdminTicket[]>('/admin/tickets', { signal });
    return data;
  },

  update: async (id: string, input: TicketRespondInput): Promise<AdminTicket> => {
    const { data } = await http.put<AdminTicket>(`/admin/tickets/${id}`, input);
    return data;
  },
};
