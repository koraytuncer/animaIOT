import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { AlarmRulesService } from '../services/alarm-rules.service';
import { UpdateSystemAlarmRuleDto } from '../dto/alarm-rules.dto';

@Controller('admin/alarm-rules')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminAlarmRulesController {
  constructor(private readonly alarmRulesService: AlarmRulesService) {}

  @Get('system')
  getSystemRule() {
    return this.alarmRulesService.getSystemRule();
  }

  @Put('system')
  @ResponseMessage(MESSAGES.admin.alarmRules.success.updated)
  updateSystemRule(@Body() dto: UpdateSystemAlarmRuleDto) {
    return this.alarmRulesService.updateSystemRule(dto);
  }
}
