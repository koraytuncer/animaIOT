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
import { AccountType, AdminRole } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { UsersService } from '../services/users.service';
import { CreateAdminUserDto, UpdateAdminUserDto } from '../dto/users.dto';

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  listAdminUsers() {
    return this.usersService.listAdminUsers();
  }

  @Get(':id')
  getAdminUser(@Param('id') id: string) {
    return this.usersService.getAdminUser(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.admin.users.success.created)
  @MinAdminRole(AdminRole.SuperAdmin)
  createAdminUser(@Body() dto: CreateAdminUserDto) {
    return this.usersService.createAdminUser(dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.admin.users.success.updated)
  @MinAdminRole(AdminRole.SuperAdmin)
  updateAdminUser(@Param('id') id: string, @Body() dto: UpdateAdminUserDto) {
    return this.usersService.updateAdminUser(id, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.admin.users.success.deleted)
  @MinAdminRole(AdminRole.SuperAdmin)
  removeAdminUser(@Param('id') id: string) {
    return this.usersService.removeAdminUser(id);
  }
}
