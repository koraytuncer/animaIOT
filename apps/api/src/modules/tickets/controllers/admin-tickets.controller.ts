import { Controller, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AccountType, AdminRole } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { TicketsService } from '../tickets.service';
import { UpdateTicketDto } from '../tickets.dto';

@Controller('admin/tickets')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminTicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  listTickets(@Query() query: PaginationQueryDto) {
    return this.ticketsService.listAll(query);
  }

  // Destek rolunun asil isi: talepleri yanitlamak (admin yazma varsayilani burada genisletilir)
  @Put(':id')
  @MinAdminRole(AdminRole.Support, AdminRole.Admin, AdminRole.SuperAdmin)
  @ResponseMessage(MESSAGES.tickets.success.updated)
  updateTicket(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateTicketDto) {
    return this.ticketsService.update(id, dto);
  }
}
