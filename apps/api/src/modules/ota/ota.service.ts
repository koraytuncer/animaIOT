import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  UpdatePolicy,
  isOtaUpdatePolicy,
  FirmwareUpdateStatus,
  UpdateChannel,
  ConfigSource,
} from '@repo/types';
import { Device, DeviceDocument } from '../devices/device.schema';
import { ConfigProfile, ConfigProfileDocument } from '../config-profiles/schemas/config-profile.schema';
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
import { isDeviceSecretValid } from '../devices/utils/device-secret.util';
import { OtaCheckDto } from './ota.dto';

@Injectable()
export class OtaService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(ConfigProfile.name)
    private configProfileModel: Model<ConfigProfileDocument>,
    @InjectModel(FirmwareVersion.name)
    private firmwareVersionModel: Model<FirmwareVersionDocument>,
    @InjectModel(FirmwareUpdateRecord.name)
    private firmwareUpdateRecordModel: Model<FirmwareUpdateRecordDocument>,
    private readonly firmwareStorage: FirmwareStorageService,
  ) {}

  /** Cihaz OTA polling — tek updatePolicy enum ile karar verir. */
  async check(dto: OtaCheckDto) {
    const device = await this.deviceModel.findOne({ deviceCode: dto.deviceCode });
    if (!device || !isDeviceSecretValid(device.deviceSecret, dto.deviceSecret)) {
      return { update: false };
    }

    await this.syncDeviceTelemetry(device, dto);

    let updatePolicy = device.updatePolicy;
    let updateChannel = device.updateChannel;

    if (device.configSource === ConfigSource.Profile && device.configProfileId) {
      const profile = await this.configProfileModel.findById(device.configProfileId);
      if (profile) {
        updatePolicy = (profile.updatePolicy as UpdatePolicy) ?? updatePolicy;
        updateChannel = (profile.updateChannel as UpdateChannel) ?? updateChannel;
      }
    }

    if (!isOtaUpdatePolicy(updatePolicy)) {
      return { update: false };
    }

    const channel = dto.channel ?? updateChannel ?? UpdateChannel.Stable;

    const pending = await this.firmwareUpdateRecordModel
      .findOne({
        deviceId: device._id,
        status: { $in: ACTIVE_UPDATE_STATUSES },
      })
      .sort({ createdAt: -1 });

    if (!pending || pending.toVersion === dto.firmwareVersion) {
      return { update: false };
    }

    const firmware = await this.firmwareVersionModel.findById(pending.firmwareId);
    if (!firmware) {
      return { update: false };
    }

    const deviceHw = dto.hardwareType ?? device.hardwareType;
    if (!isFirmwareHardwareCompatible(deviceHw, firmware)) {
      return { update: false };
    }

    const bootloader = dto.bootloaderVersion ?? device.bootloaderVersion;
    if (!isBootloaderCompatible(bootloader, firmware.minimumBootloader)) {
      return { update: false };
    }

    if (firmware.channel !== channel) {
      return { update: false };
    }

    return {
      update: true,
      version: firmware.version,
      firmwareId: firmware._id.toString(),
      url: `/ota/firmware/${firmware._id.toString()}/download`,
      sha256: firmware.checksum,
      attempt: pending.attempt,
      forced: updatePolicy === UpdatePolicy.ForceOta,
    };
  }

  /** @deprecated GET query — POST /ota/check kullanin */
  async checkLegacy(deviceCode: string, deviceSecret: string, currentVersion: string) {
    return this.check({ deviceCode, deviceSecret, firmwareVersion: currentVersion });
  }

  private async syncDeviceTelemetry(device: DeviceDocument, dto: OtaCheckDto) {
    const updates: Record<string, unknown> = { lastSeenAt: new Date() };
    if (dto.hardwareType) updates.hardwareType = dto.hardwareType;
    if (dto.bootloaderVersion) updates.bootloaderVersion = dto.bootloaderVersion;
    if (dto.firmwareVersion) updates.currentFirmwareVersion = dto.firmwareVersion;

    await this.deviceModel.updateOne({ _id: device._id }, { $set: updates });
    Object.assign(device, updates);
  }

  async getFirmwareDownload(firmwareId: string, deviceCode: string, deviceSecret: string) {
    const device = await this.deviceModel.findOne({ deviceCode });
    if (!device || !isDeviceSecretValid(device.deviceSecret, deviceSecret)) {
      throw new UnauthorizedException();
    }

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

  async acknowledgeUpdate(deviceCode: string, deviceSecret: string, version: string, success: boolean) {
    const device = await this.deviceModel.findOne({ deviceCode });
    if (!device || !isDeviceSecretValid(device.deviceSecret, deviceSecret)) {
      return { ok: false };
    }

    if (success) {
      const record = await this.firmwareUpdateRecordModel.findOneAndUpdate(
        {
          deviceId: device._id,
          toVersion: version,
          status: { $in: ACTIVE_UPDATE_STATUSES },
        },
        { status: FirmwareUpdateStatus.Success, completedAt: new Date() },
        { new: true },
      );
      if (!record) return { ok: true };

      const firmware = await this.firmwareVersionModel.findById(record.firmwareId);
      device.currentFirmwareVersion = version;
      if (firmware) {
        device.currentFirmwareId = firmware._id;
      }
      await device.save();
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

    if (incremented.attempt < MAX_OTA_ATTEMPTS) {
      await this.firmwareUpdateRecordModel.updateOne(
        { _id: incremented._id, attempt: incremented.attempt },
        {
          status: FirmwareUpdateStatus.Pending,
          errorMessage: `Attempt ${incremented.attempt} failed`,
        },
      );
      return { ok: false, retry: true, attempt: incremented.attempt };
    }

    await this.firmwareUpdateRecordModel.updateOne(
      { _id: incremented._id, attempt: incremented.attempt },
      {
        status: FirmwareUpdateStatus.Failed,
        completedAt: new Date(),
        errorMessage: `Max attempts (${MAX_OTA_ATTEMPTS}) exceeded`,
      },
    );
    return { ok: false, retry: false, attempt: incremented.attempt };
  }
}
