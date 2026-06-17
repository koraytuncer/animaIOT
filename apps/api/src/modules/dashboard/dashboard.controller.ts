import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';
import type { DashboardSummary } from './dashboard.types';

@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  getSummary(
    @Request() req,
    @Query('farmId') farmId?: string,
  ): Promise<DashboardSummary> {
    return this.dashboardService.getSummary(req.user.userId, farmId);
  }
}
