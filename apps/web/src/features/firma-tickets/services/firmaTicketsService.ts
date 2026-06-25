import { firmaHttp } from '@/core/api/firmaHttp';
import type { FirmaTicket } from '../types/ticketTypes';
import type { CreateTicketInput } from '../schemas/ticketSchema';

export const firmaTicketsService = {
  getAll: async (signal?: AbortSignal): Promise<FirmaTicket[]> => {
    const { data } = await firmaHttp.get<FirmaTicket[]>('/firms/tickets', { signal });
    return data;
  },

  create: async (input: CreateTicketInput): Promise<FirmaTicket> => {
    const { data } = await firmaHttp.post<FirmaTicket>('/firms/tickets', input);
    return data;
  },
};
