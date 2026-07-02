import { Controller, Get, Query, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { AlarmsService } from '../services/alarms.service';
import type { AuthenticatedRequest } from '../../../common/types/auth.types';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';

@UseGuards(JwtAuthGuard)
@Controller('alarms')
export class AlarmsController {
  constructor(private readonly alarmsService: AlarmsService) {}

  @Get()
  async getAlarms(
    @Request() req: AuthenticatedRequest,
    @Query('farmId', ParseObjectIdPipe) farmId?: string,
  ) {
    return this.alarmsService.findForUser(req.user.userId, farmId);
  }
}
