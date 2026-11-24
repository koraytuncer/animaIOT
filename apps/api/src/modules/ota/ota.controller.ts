import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Public } from '../../common/decorators/public.decorator';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { DeviceRateLimitGuard } from '../device-gateway/guards/device-rate-limit.guard';
import { OtaService } from './ota.service';
import { OtaAckDto, OtaCheckDto } from './ota.dto';

/**
 * Cihaz OTA sozlesmesi. Hiz siniri cihaz basinadir (DeviceRateLimitGuard).
 *
 * Cihaz sirri ASLA query string'de tasinmaz (URL'ler erisim/istek loglarina yazilir):
 * check/ack JSON govdesinde, indirme `x-device-code` + `x-device-secret` basliklarinda alir.
 * Eski GET /ota/check ve GET /ota/ack uclari bu nedenle kaldirildi.
 */
@Controller('ota')
@Public()
@SkipThrottle()
@UseGuards(DeviceRateLimitGuard)
export class OtaController {
  constructor(private readonly otaService: OtaService) {}

  /** OTA polling — cihaz JSON gonderir. */
  @Post('check')
  check(@Body() dto: OtaCheckDto) {
    return this.otaService.check(dto);
  }

  /**
   * Firmware indirme — `x-device-code` / `x-device-secret` basliklari ile.
   * `Range: bytes=N-` destekler (zayif baglantida kaldigi yerden devam → 206).
   */
  @Get('firmware/:id/download')
  async downloadFirmware(
    @Param('id', ParseObjectIdPipe) id: string,
    @Headers('x-device-code') deviceCode: string | undefined,
    @Headers('x-device-secret') deviceSecret: string | undefined,
    @Headers('range') rangeHeader: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { stream, fileName, size, range, checksum } =
      await this.otaService.getFirmwareDownload(id, deviceCode, deviceSecret, rangeHeader);

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('x-firmware-sha256', checksum);
    // Firmware icerigi ara katmanlarda onbelleklenmesin (kimlik dogrulamali icerik)
    res.setHeader('Cache-Control', 'no-store');
    if (range) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
    }

    return new StreamableFile(stream, {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${encodeURIComponent(fileName)}"`,
      length: range ? range.end - range.start + 1 : size,
    });
  }

  @Post('ack')
  acknowledge(@Body() dto: OtaAckDto) {
    return this.otaService.acknowledgeUpdate(
      dto.deviceCode,
      dto.deviceSecret,
      dto.version,
      dto.success,
      dto.errorMessage,
    );
  }
}
