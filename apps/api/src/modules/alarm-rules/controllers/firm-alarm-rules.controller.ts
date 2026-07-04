import { Body, Controller, Delete, Get, Put, Request, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import type { AuthenticatedRequest } from '../../../common/types/auth.types';
import { AlarmRulesService } from '../services/alarm-rules.service';
import { UpdateFirmaAlarmRuleDto } from '../dto/alarm-rules.dto';

@Controller('firms/alarm-rules')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Company)
export class FirmAlarmRulesController {
  constructor(private readonly alarmRulesService: AlarmRulesService) {}

  @Get()
  getRule(@Request() req: AuthenticatedRequest) {
    return this.alarmRulesService.getFirmaRule(new Types.ObjectId(req.user.firmaId!));
  }

  @Put()
  @ResponseMessage(MESSAGES.firms.success.alarmRulesUpdated)
  updateRule(@Request() req: AuthenticatedRequest, @Body() dto: UpdateFirmaAlarmRuleDto) {
    return this.alarmRulesService.updateFirmaRule(
      new Types.ObjectId(req.user.firmaId!),
      dto,
    );
  }

  @Delete()
  @ResponseMessage(MESSAGES.firms.success.alarmRulesReset)
  resetRule(@Request() req: AuthenticatedRequest) {
    return this.alarmRulesService.resetFirmaRule(new Types.ObjectId(req.user.firmaId!));
  }
}
