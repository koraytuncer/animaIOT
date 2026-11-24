import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from '../schemas/audit-log.schema';
import { resolveListWindow } from '../../../common/dto/pagination-query.dto';

/** Sayfalama verilmediginde donen en yeni kayit sayisi — gunluk sinirsiz buyur. */
const DEFAULT_AUDIT_LOG_LIMIT = 1000;
import type {
  AuditLogFilters,
  RecordAuditParams,
} from '../types/audit-log.types';

export type {
  AuditActor,
  AuditLogFilters,
  RecordAuditParams,
} from '../types/audit-log.types';

@Injectable()
export class AuditLogsService {
  private readonly logger = new Logger(AuditLogsService.name);

  constructor(
    @InjectModel(AuditLog.name)
    private auditLogModel: Model<AuditLogDocument>,
  ) {}

  /**
   * Denetim kaydi olusturur. Denetim yazimi ana islemi bloklamaz/basarisiz etmez —
   * hata olursa loglanir ve yutulur.
   */
  async record(params: RecordAuditParams): Promise<void> {
    try {
      await this.auditLogModel.create({
        action: params.action,
        adminUserId: params.actor.userId,
        adminUserName: params.actor.email,
        targetEntity: params.targetEntity,
        targetId: params.targetId,
        targetLabel: params.targetLabel,
        details: params.details,
        ipAddress: params.actor.ipAddress,
      });
    } catch (err) {
      this.logger.error(
        `Denetim kaydi yazilamadi (${params.action})`,
        err as Error,
      );
    }
  }

  async list(filters?: AuditLogFilters) {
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

    const { skip, limit } = resolveListWindow(filters, DEFAULT_AUDIT_LOG_LIMIT);
    return this.auditLogModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
  }
}
