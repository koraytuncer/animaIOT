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
import { AccountType, AdminRole, AuditAction } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { MinAdminRole } from '../../../common/decorators/admin-role.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { CurrentAuditActor } from '../../../common/decorators/current-audit-actor.decorator';
import { MESSAGES } from '../../../common/messages';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { FirmwareTempCleanupInterceptor } from '../config/firmware-temp-cleanup.interceptor';
import { FirmwareService } from '../services/firmware.service';
import { DeployFirmwareUseCase } from '../use-cases/deploy-firmware.use-case';
import {
  AuditLogsService,
  type AuditActor,
} from '../../audit-logs/services/audit-logs.service';
import { CancelRolloutDto, FirmwareUploadDto, FirmwareRolloutDto } from '../dto/firmware.dto';
import {
  createFirmwareUploadOptions,
  getFirmwareMaxBytes,
} from '../config/firmware-upload.config';
import type { FirmwareUploadFile } from '../types/firmware-upload.types';

@Controller('admin/firmware')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminFirmwareController {
  constructor(
    private readonly firmwareService: FirmwareService,
    private readonly deployFirmwareUseCase: DeployFirmwareUseCase,
    private readonly auditLogs: AuditLogsService,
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
  getRolloutDetail(@Param('rolloutId', ParseObjectIdPipe) rolloutId: string) {
    return this.firmwareService.getRolloutDetail(rolloutId);
  }

  /** Rollout iptal — `rollback: true` ile yeni sürümü almış cihazlar geri döndürülür */
  @Post('rollouts/:rolloutId/cancel')
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  async cancelRollout(
    @Param('rolloutId', ParseObjectIdPipe) rolloutId: string,
    @Body() dto: CancelRolloutDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.firmwareService.cancelRollout(rolloutId, {
      rollback: dto.rollback === true,
    });
    await this.auditLogs.record({
      action: AuditAction.FirmwareRolloutCancelled,
      actor,
      targetEntity: 'firmware_rollout',
      targetId: rolloutId,
      details: {
        rollback: dto.rollback === true,
        rollbackDeviceCount: result.rollbackDeviceCount,
        rollbackSkippedCount: result.rollbackSkippedCount,
      },
    });
    return result;
  }

  @Get(':id/download')
  async downloadFirmware(@Param('id', ParseObjectIdPipe) id: string) {
    const { stream, fileName, size } = await this.firmwareService.getFirmwareFile(id);
    return new StreamableFile(stream, {
      type: 'application/octet-stream',
      disposition: `attachment; filename="${encodeURIComponent(fileName)}"`,
      length: size,
    });
  }

  @Get(':id/devices')
  listFirmwareDevices(@Param('id', ParseObjectIdPipe) id: string) {
    return this.firmwareService.listDevicesByFirmware(id);
  }

  @Get(':id')
  getFirmware(@Param('id', ParseObjectIdPipe) id: string) {
    return this.firmwareService.getFirmware(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.admin.firmware.success.uploaded)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  // Cleanup interceptor DISTA olmali: DTO/servis hatasinda da gecici dosya silinir
  @UseInterceptors(
    FirmwareTempCleanupInterceptor,
    FileInterceptor('file', createFirmwareUploadOptions(getFirmwareMaxBytes())),
  )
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
  removeFirmware(@Param('id', ParseObjectIdPipe) id: string) {
    return this.firmwareService.removeFirmware(id);
  }

  @Post(':id/rollout')
  @ResponseMessage(MESSAGES.admin.firmware.success.rolloutCreated)
  @MinAdminRole(AdminRole.Admin, AdminRole.SuperAdmin)
  async createRollout(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: FirmwareRolloutDto,
    @CurrentAuditActor() actor: AuditActor,
  ) {
    const result = await this.deployFirmwareUseCase.execute({ ...dto, firmwareId: id });
    await this.auditLogs.record({
      action: AuditAction.FirmwareDeployed,
      actor,
      targetEntity: 'firmware',
      targetId: id,
      details: { targetType: dto.targetType, rollbackFirmwareId: dto.rollbackFirmwareId },
    });
    return result;
  }
}

