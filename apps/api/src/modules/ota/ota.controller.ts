import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { StreamableFile } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { OtaService } from './ota.service';
import { OtaAckDto, OtaCheckDto } from './ota.dto';

@Controller('ota')
@Public()
export class OtaController {
  constructor(private readonly otaService: OtaService) {}

  /** Birincil OTA polling — cihaz JSON gonderir. */
  @Post('check')
  check(@Body() dto: OtaCheckDto) {
    return this.otaService.check(dto);
  }

  /** @deprecated GET query — POST /ota/check kullanin */
  @Get('check')
  checkLegacy(
    @Query('deviceCode') deviceCode: string,
    @Query('deviceSecret') deviceSecret: string,
    @Query('version') version: string,
  ) {
    return this.otaService.checkLegacy(deviceCode, deviceSecret, version);
  }

  @Get('firmware/:id/download')
  async downloadFirmware(
    @Param('id') id: string,
    @Query('deviceCode') deviceCode: string,
    @Query('deviceSecret') deviceSecret: string,
  ) {
    const { stream, fileName, size } = await this.otaService.getFirmwareDownload(
      id,
      deviceCode,
      deviceSecret,
    );
    return new StreamableFile(stream, {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${encodeURIComponent(fileName)}"`,
      length: size,
    });
  }

  @Post('ack')
  acknowledgePost(@Body() dto: OtaAckDto) {
    return this.otaService.acknowledgeUpdate(
      dto.deviceCode,
      dto.deviceSecret,
      dto.version,
      dto.success !== false,
      dto.errorMessage,
    );
  }

  /** @deprecated GET ack — POST /ota/ack kullanin */
  @Get('ack')
  acknowledgeGet(
    @Query('deviceCode') deviceCode: string,
    @Query('deviceSecret') deviceSecret: string,
    @Query('version') version: string,
    @Query('success') success?: string,
  ) {
    return this.otaService.acknowledgeUpdate(
      deviceCode,
      deviceSecret,
      version,
      success !== 'false' && success !== '0',
    );
  }
}
