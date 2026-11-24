import type { AuditAction } from '@repo/types';

export interface AuditLogFilters {
  action?: string;
  adminUserId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

/** Denetim kaydinin aktoru — controller'da req.user'dan alinir. */
export interface AuditActor {
  userId: string;
  email: string;
  ipAddress?: string;
}

export interface RecordAuditParams {
  action: AuditAction;
  actor: AuditActor;
  targetEntity: string;
  targetId: string;
  targetLabel?: string;
  details?: Record<string, unknown>;
}
