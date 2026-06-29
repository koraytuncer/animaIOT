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
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { ConfigProfilesService } from '../services/config-profiles.service';
import { CreateConfigProfileDto, UpdateConfigProfileDto } from '../dto/config-profile.dto';

@Controller('admin/config-profiles')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminConfigProfilesController {
  constructor(private readonly configProfilesService: ConfigProfilesService) {}

  @Get()
  listConfigProfiles() {
    return this.configProfilesService.listProfiles();
  }

  @Get(':id')
  getConfigProfile(@Param('id') id: string) {
    return this.configProfilesService.getProfile(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.devices.success.updated)
  createConfigProfile(@Body() dto: CreateConfigProfileDto) {
    return this.configProfilesService.createProfile(dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  updateConfigProfile(@Param('id') id: string, @Body() dto: UpdateConfigProfileDto) {
    return this.configProfilesService.updateProfile(id, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  removeConfigProfile(@Param('id') id: string) {
    return this.configProfilesService.removeProfile(id);
  }
}
