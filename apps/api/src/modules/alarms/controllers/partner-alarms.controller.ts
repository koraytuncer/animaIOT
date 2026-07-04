import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { AlarmsService } from '../services/alarms.service';
import type { AuthenticatedRequest } from '../../../common/types/auth.types';

@Controller('partners/alarms')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Company)
export class PartnerAlarmsController {
  constructor(private readonly alarmsService: AlarmsService) {}

  @Get()
  async getAlarms(@Request() req: AuthenticatedRequest) {
    return this.alarmsService.findForPartner(req.user.partnerId!);
  }
}
