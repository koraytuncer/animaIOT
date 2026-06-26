import type { AuditAction } from '@repo/types';

export interface AuditLog {
  _id: string;
  action: AuditAction;
  adminUserId: string;
  adminUserName: string;
  targetEntity: string;
  targetId: string;
  targetLabel?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

export interface AuditLogFilters {
  action?: string;
  adminUserId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}
