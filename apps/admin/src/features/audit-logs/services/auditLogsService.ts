import { http } from '@/core/api/http';
import type { AuditLog, AuditLogFilters } from '../types/auditLogTypes';

export const auditLogsService = {
  getAll: async (filters?: AuditLogFilters, signal?: AbortSignal): Promise<AuditLog[]> => {
    const { data } = await http.get<AuditLog[]>('/admin/audit-logs', {
      params: filters,
      signal,
    });
    return data;
  },
};
