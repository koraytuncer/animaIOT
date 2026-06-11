import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { OtaService } from './ota.service';
import { CreateFirmwareDto } from './ota.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';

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
  @ResponseMessage('Firmware yayınlandı')
  release(@Body() dto: CreateFirmwareDto) {
    return this.otaService.release(dto);
  }
}
