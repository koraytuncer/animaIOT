import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  StreamableFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AccountType, AdminRole } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { FirmwareService } from '../services/firmware.service';
import { DeployFirmwareUseCase } from '../use-cases/deploy-firmware.use-case';
import { FirmwareUploadDto, FirmwareRolloutDto } from '../dto/firmware.dto';
import {
  createFirmwareUploadOptions,
  getFirmwareMaxBytes,
} from '../config/firmware-upload.config';
import type { FirmwareUploadFile } from '../types/firmware-upload.types';

@Controller('admin/firmware')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AccountType.Admin)
export class AdminFirmwareController {
  constructor(
    private readonly firmwareService: FirmwareService,
    private readonly deployFirmwareUseCase: DeployFirmwareUseCase,
  ) {}

  @Get()
  listFirmware() {
    return this.firmwareService.listFirmware();
  }

  /** Tüm rollout'ları listele — /:id'den önce olmalı */
  @Get('rollouts')
  listRollouts() {
    return this.firmwareService.listAllRollouts();
  }

  /** Rollout detay + cihaz kayıtları */
  @Get('rollouts/:rolloutId')
  getRolloutDetail(@Param('rolloutId') rolloutId: string) {
    return this.firmwareService.getRolloutDetail(rolloutId);
  }

  /** Rollout iptal */
  @Post('rollouts/:rolloutId/cancel')
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  cancelRollout(@Param('rolloutId') rolloutId: string) {
    return this.firmwareService.cancelRollout(rolloutId);
  }

  @Get(':id/download')
  async downloadFirmware(@Param('id') id: string) {
    const { stream, fileName, size } = await this.firmwareService.getFirmwareFile(id);
    return new StreamableFile(stream, {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${encodeURIComponent(fileName)}"`,
      length: size,
    });
  }

  @Get(':id/devices')
  listFirmwareDevices(@Param('id') id: string) {
    return this.firmwareService.listDevicesByFirmware(id);
  }

  @Get(':id')
  getFirmware(@Param('id') id: string) {
    return this.firmwareService.getFirmware(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.admin.firmware.success.uploaded)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  @UseInterceptors(FileInterceptor('file', createFirmwareUploadOptions(getFirmwareMaxBytes())))
  uploadFirmware(
    @Body() dto: FirmwareUploadDto,
    @UploadedFile() file: FirmwareUploadFile | undefined,
  ) {
    if (!file) {
      throw new BadRequestException(MESSAGES.admin.firmware.error.fileRequired);
    }
    return this.firmwareService.uploadFirmware(dto, file);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.admin.firmware.success.deleted)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  removeFirmware(@Param('id') id: string) {
    return this.firmwareService.removeFirmware(id);
  }

  @Post(':id/rollout')
  @ResponseMessage(MESSAGES.admin.firmware.success.rolloutCreated)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  createRollout(@Param('id') id: string, @Body() dto: FirmwareRolloutDto) {
    return this.deployFirmwareUseCase.execute({ ...dto, firmwareId: id });
  }
}

