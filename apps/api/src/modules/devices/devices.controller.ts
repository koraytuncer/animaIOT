import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DevicesService } from './devices.service';
import { CreateDeviceDto, UpdateDeviceDto } from './devices.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@UseGuards(JwtAuthGuard)
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  findAll(@Request() req) {
    return this.devicesService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string, @Request() req) {
    return this.devicesService.findOne(id, req.user.userId);
  }

  @Post()
  @ResponseMessage(MESSAGES.devices.success.created)
  create(@Request() req, @Body() dto: CreateDeviceDto) {
    return this.devicesService.create(req.user.userId, dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.devices.success.updated)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Request() req,
    @Body() dto: UpdateDeviceDto,
  ) {
    return this.devicesService.update(id, req.user.userId, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.devices.success.deleted)
  remove(@Param('id', ParseObjectIdPipe) id: string, @Request() req) {
    return this.devicesService.remove(id, req.user.userId);
  }
}
