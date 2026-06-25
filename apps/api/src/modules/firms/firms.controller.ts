import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AccountType } from '@repo/types';
import { FirmsService } from './firms.service';
import {
  RegisterFirmaDto,
  FirmaLoginDto,
  UpdateFirmaSettingsDto,
} from './firms.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

@Controller('firms')
export class FirmsController {
  constructor(private readonly firmsService: FirmsService) {}

  // --- Public ---

  @Post('register')
  @ResponseMessage(MESSAGES.firms.success.registered)
  register(@Body() dto: RegisterFirmaDto) {
    return this.firmsService.register(dto);
  }

  @Post('login')
  @ResponseMessage(MESSAGES.auth.success.login)
  login(@Body() dto: FirmaLoginDto) {
    return this.firmsService.login(dto);
  }

  // --- Company (giriş yapmış firma) ---

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AccountType.Company)
  getMe(@Request() req: AuthenticatedRequest) {
    return this.firmsService.getMe(req.user.firmaId!);
  }

  @Put('me/settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AccountType.Company)
  @ResponseMessage(MESSAGES.firms.success.settingsUpdated)
  updateSettings(
    @Request() req: AuthenticatedRequest,
    @Body() dto: UpdateFirmaSettingsDto,
  ) {
    return this.firmsService.updateSettings(req.user.firmaId!, dto);
  }

  @Get('devices')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AccountType.Company)
  getDevices(@Request() req: AuthenticatedRequest) {
    return this.firmsService.getDevices(req.user.firmaId!);
  }

  @Get('devices/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(AccountType.Company)
  getDeviceDetail(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.firmsService.getDeviceDetail(req.user.firmaId!, id);
  }
}
