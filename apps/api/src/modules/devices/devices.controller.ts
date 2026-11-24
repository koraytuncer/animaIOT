import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DevicesService } from './devices.service';
import { ClaimDeviceDto, CreateDeviceDto, UpdateDeviceDto } from './dto/devices.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import type { AuthenticatedRequest } from '../../common/types/auth.types';
import { Roles } from '../../common/decorators/roles.decorator';
import { AccountType } from '@repo/types';

@UseGuards(JwtAuthGuard)
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  findAll(
    @Request() req: AuthenticatedRequest,
    @Query('farmId', ParseObjectIdPipe) farmId?: string,
  ) {
    return this.devicesService.findAll(req.user.userId, farmId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.devicesService.findOne(id, req.user.userId);
  }

  // Aktivasyon kodu kaba kuvvet denemelerine karsi siki sinir
  @Post('claim')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.devices.success.claimed)
  claim(@Request() req: AuthenticatedRequest, @Body() dto: ClaimDeviceDto) {
    return this.devicesService.claim(req.user.userId, dto);
  }

  // Envanter dışı cihaz üretimini önlemek için yalnızca admin; çiftçi akışı POST /devices/claim
  @Post()
  @Roles(AccountType.Admin)
  @ResponseMessage(MESSAGES.devices.success.created)
  create(@Request() req: AuthenticatedRequest, @Body() dto: CreateDeviceDto) {
    return this.devicesService.create(req.user.userId, dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req: AuthenticatedRequest,
    @Body() dto: UpdateDeviceDto,
  ) {
    return this.devicesService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.devicesService.remove(id, req.user.userId);
  }
}
