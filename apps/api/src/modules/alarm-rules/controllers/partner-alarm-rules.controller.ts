import { Body, Controller, Delete, Get, Put, Request, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import type { AuthenticatedRequest } from '../../../common/types/auth.types';
import { AlarmRulesService } from '../services/alarm-rules.service';
import { UpdatePartnerAlarmRuleDto } from '../dto/alarm-rules.dto';

@Controller('partners/alarm-rules')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Company)
export class PartnerAlarmRulesController {
  constructor(private readonly alarmRulesService: AlarmRulesService) {}

  @Get()
  getRule(@Request() req: AuthenticatedRequest) {
    return this.alarmRulesService.getPartnerRule(new Types.ObjectId(req.user.partnerId!));
  }

  @Put()
  @ResponseMessage(MESSAGES.partners.success.alarmRulesUpdated)
  updateRule(@Request() req: AuthenticatedRequest, @Body() dto: UpdatePartnerAlarmRuleDto) {
    return this.alarmRulesService.updatePartnerRule(
      new Types.ObjectId(req.user.partnerId!),
      dto,
    );
  }

  @Delete()
  @ResponseMessage(MESSAGES.partners.success.alarmRulesReset)
  resetRule(@Request() req: AuthenticatedRequest) {
    return this.alarmRulesService.resetPartnerRule(new Types.ObjectId(req.user.partnerId!));
  }
}
