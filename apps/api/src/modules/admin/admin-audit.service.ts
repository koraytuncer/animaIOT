import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';

interface AuditLogFilters {
  action?: string;
  adminUserId?: string;
  startDate?: string;
  endDate?: string;
}

@Injectable()
export class AdminAuditService {
  constructor(
    @InjectModel(AuditLog.name)
    private auditLogModel: Model<AuditLogDocument>,
  ) {}

  /** Denetim gunluklerini filtreli listele. */
  async listAuditLogs(filters?: AuditLogFilters) {
    const query: Record<string, unknown> = {};

    if (filters?.action) {
      query.action = filters.action;
    }

    if (filters?.adminUserId) {
      query.adminUserId = filters.adminUserId;
    }

    if (filters?.startDate || filters?.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (filters.startDate) {
        dateFilter.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        dateFilter.$lte = new Date(filters.endDate);
      }
      query.createdAt = dateFilter;
    }

    return this.auditLogModel.find(query).sort({ createdAt: -1 });
  }
}
