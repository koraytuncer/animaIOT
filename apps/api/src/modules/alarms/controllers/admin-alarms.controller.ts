import { Controller, Get, UseGuards } from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { AlarmsService } from '../services/alarms.service';

@Controller('admin/alarms')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminAlarmsController {
  constructor(private readonly alarmsService: AlarmsService) {}

  @Get()
  async getAlarms() {
    return this.alarmsService.findForAdmin();
  }
}
