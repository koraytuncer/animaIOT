import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gatewaysService } from '../services/gatewaysService';
import type { GatewayCreateInput, GatewayUpdateInput } from '../schemas/gatewaySchema';

export const GATEWAYS_KEY = ['admin', 'gateways'] as const;

export function gatewayDetailKey(id: string) {
  return [...GATEWAYS_KEY, id] as const;
}

export function useGateways() {
  return useQuery({
    queryKey: GATEWAYS_KEY,
    queryFn: ({ signal }) => gatewaysService.getAll(signal),
  });
}

export function useGatewayDetail(id: string) {
  return useQuery({
    queryKey: gatewayDetailKey(id),
    queryFn: ({ signal }) => gatewaysService.getById(id, signal),
    enabled: !!id,
  });
}

export function useCreateGateway() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: GatewayCreateInput) => gatewaysService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: GATEWAYS_KEY }),
  });
}

export function useUpdateGateway() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: GatewayUpdateInput }) =>
      gatewaysService.update(id, input),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: GATEWAYS_KEY });
      qc.invalidateQueries({ queryKey: gatewayDetailKey(id) });
    },
  });
}

export function useDeleteGateway() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => gatewaysService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: GATEWAYS_KEY }),
  });
}
