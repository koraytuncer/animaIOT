import { http } from '@/core/api/http';
import type { Gateway, GatewayDetail } from '../types/gatewayTypes';
import type { GatewayCreateInput, GatewayUpdateInput } from '../schemas/gatewaySchema';

export const gatewaysService = {
  getAll: async (signal?: AbortSignal): Promise<Gateway[]> => {
    const { data } = await http.get<Gateway[]>('/admin/gateways', { signal });
    return data;
  },

  getById: async (id: string, signal?: AbortSignal): Promise<GatewayDetail> => {
    const { data } = await http.get<GatewayDetail>(`/admin/gateways/${id}`, { signal });
    return data;
  },

  create: async (input: GatewayCreateInput): Promise<Gateway> => {
    const { data } = await http.post<Gateway>('/admin/gateways', input);
    return data;
  },

  update: async (id: string, input: GatewayUpdateInput): Promise<Gateway> => {
    const { data } = await http.put<Gateway>(`/admin/gateways/${id}`, input);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/admin/gateways/${id}`);
  },
};
