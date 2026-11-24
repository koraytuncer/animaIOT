import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';
import type { DashboardSummary } from './dashboard.types';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  getSummary(
    @Request() req: AuthenticatedRequest,
    @Query('farmId', ParseObjectIdPipe) farmId?: string,
  ): Promise<DashboardSummary> {
    return this.dashboardService.getSummary(req.user.userId, farmId);
  }
}
