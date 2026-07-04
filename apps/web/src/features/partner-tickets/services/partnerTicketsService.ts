import { partnerHttp } from '@/core/api/partnerHttp';
import type { PartnerTicket } from '../types/ticketTypes';
import type { CreateTicketInput } from '../schemas/ticketSchema';

export const partnerTicketsService = {
  getAll: async (signal?: AbortSignal): Promise<PartnerTicket[]> => {
    const { data } = await partnerHttp.get<PartnerTicket[]>('/partners/tickets', { signal });
    return data;
  },

  create: async (input: CreateTicketInput): Promise<PartnerTicket> => {
    const { data } = await partnerHttp.post<PartnerTicket>('/partners/tickets', input);
    return data;
  },
};
