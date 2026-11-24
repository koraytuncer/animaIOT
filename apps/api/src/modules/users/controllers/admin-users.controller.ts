import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AccountType, AdminRole, AuditAction } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { CurrentAuditActor } from '../../../common/decorators/current-audit-actor.decorator';
import { MESSAGES } from '../../../common/messages';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { UsersService } from '../services/users.service';
import {
  AuditLogsService,
  type AuditActor,
} from '../../audit-logs/services/audit-logs.service';
import { CreateAdminUserDto, UpdateAdminUserDto } from '../dto/users.dto';

@Controller('admin/users')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminUsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  @Get()
  listAdminUsers() {
    return this.usersService.listAdminUsers();
  }

  @Get(':id')
  getAdminUser(@Param('id', ParseObjectIdPipe) id: string) {
    return this.usersService.getAdminUser(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.admin.users.success.created)
  @MinAdminRole(AdminRole.SuperAdmin)
  async createAdminUser(
    @Body() dto: CreateAdminUserDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const user = await this.usersService.createAdminUser(dto);
    await this.auditLogs.record({
      action: AuditAction.AdminCreated,
      actor,
      targetEntity: 'user',
      targetId: String((user as { _id: unknown })._id),
      targetLabel: dto.email,
    });
    return user;
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.admin.users.success.updated)
  @MinAdminRole(AdminRole.SuperAdmin)
  async updateAdminUser(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateAdminUserDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const user = await this.usersService.updateAdminUser(id, dto);
    await this.auditLogs.record({
      action: AuditAction.AdminUpdated,
      actor,
      targetEntity: 'user',
      targetId: id,
      targetLabel: user.email,
    });
    return user;
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.admin.users.success.deleted)
  @MinAdminRole(AdminRole.SuperAdmin)
  async removeAdminUser(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    await this.usersService.removeAdminUser(id, actor.userId);
    await this.auditLogs.record({
      action: AuditAction.AdminDeleted,
      actor,
      targetEntity: 'user',
      targetId: id,
    });
  }
}
