import {
  Controller,
  Post,
  Get,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AccountType } from '@repo/types';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './tickets.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

/** Partner tarafı destek talepleri. Admin tarafı AdminTicketsController'da. */
@Controller('partners/tickets')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Company)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ResponseMessage(MESSAGES.tickets.success.created)
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateTicketDto) {
    return this.ticketsService.create(req.user.partnerId!, req.user.userId, dto);
  }

  @Get()
  list(@Request() req: AuthenticatedRequest) {
    return this.ticketsService.listForPartner(req.user.partnerId!);
  }
}
