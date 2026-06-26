import { useQuery } from '@tanstack/react-query';
import { auditLogsService } from '../services/auditLogsService';
import type { AuditLogFilters } from '../types/auditLogTypes';

export const AUDIT_LOGS_KEY = ['admin', 'audit-logs'] as const;

export function useAuditLogs(filters?: AuditLogFilters) {
  return useQuery({
    queryKey: [...AUDIT_LOGS_KEY, filters],
    queryFn: ({ signal }) => auditLogsService.getAll(filters, signal),
  });
}
