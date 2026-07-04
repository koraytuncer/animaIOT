import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UpdatePolicy, isOtaUpdatePolicy, FirmwareUpdateStatus, UpdateChannel } from '@repo/types';
import { DeviceAuthService } from '../devices/services/device-auth.service';
import { DeviceRuntimeConfigService } from '../devices/services/device-runtime-config.service';
import { FirmwareVersion, FirmwareVersionDocument } from '../firmware/schemas/firmware-version.schema';
import {
  FirmwareUpdateRecord,
  FirmwareUpdateRecordDocument,
} from '../firmware/schemas/firmware-update-record.schema';
import { FirmwareStorageService } from '../firmware/services/firmware-storage.service';
import {
  ACTIVE_UPDATE_STATUSES,
  isBootloaderCompatible,
  isFirmwareHardwareCompatible,
  MAX_OTA_ATTEMPTS,
} from '../firmware/utils/firmware-rollout.helper';
import { RolloutService } from '../firmware/services/rollout.service';
import { OtaCheckDto } from './ota.dto';

@Injectable()
export class OtaService {
  constructor(
    @InjectModel(FirmwareVersion.name)
    private firmwareVersionModel: Model<FirmwareVersionDocument>,
    @InjectModel(FirmwareUpdateRecord.name)
    private firmwareUpdateRecordModel: Model<FirmwareUpdateRecordDocument>,
    private readonly firmwareStorage: FirmwareStorageService,
    private readonly deviceAuth: DeviceAuthService,
    private readonly runtimeConfig: DeviceRuntimeConfigService,
    private readonly rolloutService: RolloutService,
  ) {}

  /** Cihaz OTA polling — tek updatePolicy enum ile karar verir; ayni cagri heartbeat olarak da calisir. */
  async check(dto: OtaCheckDto) {
    const device = await this.deviceAuth.tryAuthenticate(dto.deviceCode, dto.deviceSecret);
    if (!device) {
      return { update: false };
    }

    await this.deviceAuth.syncReportedState(device, dto);

    const { updatePolicy, updateChannel } = await this.runtimeConfig.getEffectiveOtaPolicy(device);
    const { configHash } = await this.runtimeConfig.getEffectiveConfig(device);

    if (!isOtaUpdatePolicy(updatePolicy)) {
      return { update: false, configHash };
    }

    const channel = dto.channel ?? updateChannel ?? UpdateChannel.Stable;

    const pending = await this.firmwareUpdateRecordModel
      .findOne({
        deviceId: device._id,
        status: { $in: ACTIVE_UPDATE_STATUSES },
      })
      .sort({ createdAt: -1 });

    if (!pending || pending.toVersion === dto.firmwareVersion) {
      return { update: false, configHash };
    }

    const firmware = await this.firmwareVersionModel.findById(pending.firmwareId);
    if (!firmware) {
      return { update: false, configHash };
    }

    const deviceHw = dto.hardwareType ?? device.hardwareType;
    if (!isFirmwareHardwareCompatible(deviceHw, firmware)) {
      return { update: false, configHash };
    }

    const bootloader = dto.bootloaderVersion ?? device.bootloaderVersion;
    if (!isBootloaderCompatible(bootloader, firmware.minimumBootloader)) {
      return { update: false, configHash };
    }

    if (firmware.channel !== channel) {
      return { update: false, configHash };
    }

    return {
      update: true,
      version: firmware.version,
      firmwareId: firmware._id.toString(),
      url: `/ota/firmware/${firmware._id.toString()}/download`,
      sha256: firmware.checksum,
      attempt: pending.attempt,
      forced: updatePolicy === UpdatePolicy.ForceOta,
      configHash,
    };
  }

  /** @deprecated GET query — POST /ota/check kullanin */
  async checkLegacy(deviceCode: string, deviceSecret: string, currentVersion: string) {
    return this.check({ deviceCode, deviceSecret, firmwareVersion: currentVersion });
  }

  async getFirmwareDownload(firmwareId: string, deviceCode: string, deviceSecret: string) {
    await this.deviceAuth.authenticate(deviceCode, deviceSecret);

    const firmware = await this.firmwareVersionModel.findById(firmwareId);
    if (!firmware) {
      throw new NotFoundException('Firmware bulunamadı');
    }

    const size = await this.firmwareStorage.getFileSize(firmware.storageKey);
    const stream = this.firmwareStorage.openReadStream(firmware.storageKey);

    return {
      stream,
      fileName: firmware.fileName,
      size,
      checksum: firmware.checksum,
    };
  }

  async acknowledgeUpdate(
    deviceCode: string,
    deviceSecret: string,
    version: string,
    success: boolean,
    errorMessage?: string,
  ) {
    const device = await this.deviceAuth.tryAuthenticate(deviceCode, deviceSecret);
    if (!device) {
      return { ok: false };
    }

    let rolloutId: string | undefined;

    if (success) {
      const record = await this.firmwareUpdateRecordModel.findOneAndUpdate(
        {
          deviceId: device._id,
          toVersion: version,
          status: { $in: ACTIVE_UPDATE_STATUSES },
        },
        { status: FirmwareUpdateStatus.Success, completedAt: new Date(), errorMessage: undefined },
        { new: true },
      );
      if (!record) return { ok: true };

      rolloutId = record.rolloutId?.toString();

      const firmware = await this.firmwareVersionModel.findById(record.firmwareId);
      device.currentFirmwareVersion = version;
      if (firmware) {
        device.currentFirmwareId = firmware._id;
      }
      await device.save();
      await this.rolloutService.syncRolloutProgress(rolloutId);
      return { ok: true, attempt: record.attempt };
    }

    const incremented = await this.firmwareUpdateRecordModel.findOneAndUpdate(
        {
          deviceId: device._id,
          toVersion: version,
          status: { $in: ACTIVE_UPDATE_STATUSES },
        },
        { $inc: { attempt: 1 } },
        { new: true },
      );
      if (!incremented) return { ok: false };

      rolloutId = incremented.rolloutId?.toString();
      const attemptMsg =
        errorMessage?.trim() || `Deneme ${incremented.attempt} başarısız`;

      if (incremented.attempt < MAX_OTA_ATTEMPTS) {
        await this.firmwareUpdateRecordModel.updateOne(
          { _id: incremented._id, attempt: incremented.attempt },
          {
            status: FirmwareUpdateStatus.Pending,
            errorMessage: attemptMsg,
          },
        );
        await this.rolloutService.syncRolloutProgress(rolloutId);
        return { ok: false, retry: true, attempt: incremented.attempt };
      }

      await this.firmwareUpdateRecordModel.updateOne(
        { _id: incremented._id, attempt: incremented.attempt },
        {
          status: FirmwareUpdateStatus.Failed,
          completedAt: new Date(),
          errorMessage: errorMessage?.trim() || `Maksimum deneme (${MAX_OTA_ATTEMPTS}) aşıldı`,
        },
      );
      await this.rolloutService.syncRolloutProgress(rolloutId);
      return { ok: false, retry: false, attempt: incremented.attempt };
  }
}
