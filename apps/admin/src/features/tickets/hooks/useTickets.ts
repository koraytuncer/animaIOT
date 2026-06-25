import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ticketsService } from '../services/ticketsService';
import type { TicketRespondInput } from '../schemas/ticketSchema';

export const TICKETS_KEY = ['admin', 'tickets'] as const;

export function useTickets() {
  return useQuery({
    queryKey: TICKETS_KEY,
    queryFn: ({ signal }) => ticketsService.getAll(signal),
  });
}

export function useRespondTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TicketRespondInput }) =>
      ticketsService.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: TICKETS_KEY }),
  });
}
