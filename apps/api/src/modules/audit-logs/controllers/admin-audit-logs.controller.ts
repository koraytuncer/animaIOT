import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { AuditLogsService } from '../services/audit-logs.service';
import { AuditLogQueryDto } from '../dto/audit-log-query.dto';

@Controller('admin/audit-logs')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminAuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  listAuditLogs(@Query() query: AuditLogQueryDto) {
    return this.auditLogsService.list({
      action: query.action,
      adminUserId: query.adminUserId,
      startDate: query.from,
      endDate: query.to,
      page: query.page,
      limit: query.limit,
    });
  }
}
