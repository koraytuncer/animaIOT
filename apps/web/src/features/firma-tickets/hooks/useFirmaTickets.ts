import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { firmaTicketsService } from '../services/firmaTicketsService';
import type { CreateTicketInput } from '../schemas/ticketSchema';

export const FIRMA_TICKETS_KEY = ['firma', 'tickets'] as const;

export function useFirmaTickets() {
  return useQuery({
    queryKey: FIRMA_TICKETS_KEY,
    queryFn: ({ signal }) => firmaTicketsService.getAll(signal),
  });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTicketInput) => firmaTicketsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: FIRMA_TICKETS_KEY }),
  });
}
