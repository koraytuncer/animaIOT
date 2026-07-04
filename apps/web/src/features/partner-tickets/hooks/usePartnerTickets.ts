import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { partnerTicketsService } from '../services/partnerTicketsService';
import type { CreateTicketInput } from '../schemas/ticketSchema';

export const PARTNER_TICKETS_KEY = ['partner', 'tickets'] as const;

export function usePartnerTickets() {
  return useQuery({
    queryKey: PARTNER_TICKETS_KEY,
    queryFn: ({ signal }) => partnerTicketsService.getAll(signal),
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTicketInput) => partnerTicketsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: PARTNER_TICKETS_KEY }),
  });
}
