import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OtaService } from './ota.service';
import { CreateFirmwareDto } from './ota.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';

@Controller('ota')
export class OtaController {
  constructor(private readonly otaService: OtaService) {}

  // Cihaz bu endpoint'i polling ile çağırır — JWT gereksiz
  @Get('check')
  check(
    @Query('deviceCode') deviceCode: string,
    @Query('version') version: string,
  ) {
    return this.otaService.check(deviceCode, version);
  }

  @Post('release')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage(MESSAGES.ota.success.released)
  release(@Body() dto: CreateFirmwareDto) {
    return this.otaService.release(dto);
  }
}
