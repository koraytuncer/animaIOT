import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { isOtaUpdatePolicy, FirmwareUpdateStatus, UpdateChannel } from '@repo/types';
import { ADMIN_FIRMWARE_MESSAGES, MESSAGES } from '../../common/messages';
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
  MAX_OTA_DOWNLOADS,
} from '../firmware/utils/firmware-rollout.helper';
import { RolloutService } from '../firmware/services/rollout.service';
import { OtaCheckDto } from './ota.dto';
import { parseRangeHeader } from './utils/http-range.util';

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

    // {deviceId, status, createdAt} index'i ile — her poll'da calisir
    const pending = await this.firmwareUpdateRecordModel
      .findOne({
        deviceId: device._id,
        status: { $in: ACTIVE_UPDATE_STATUSES },
      })
      .sort({ createdAt: -1 });

    if (!pending || pending.toVersion === dto.firmwareVersion) {
      return { update: false, configHash };
    }

    // Cihaz firmware'i defalarca indirip hic ack gondermediyse (flash sirasinda cokuyor)
    // guncellemeyi sonsuza kadar teklif etme — kaydi basarisiz kapat.
    if (pending.downloadCount >= MAX_OTA_DOWNLOADS) {
      const failed = await this.firmwareUpdateRecordModel.findOneAndUpdate(
        { _id: pending._id, status: { $in: ACTIVE_UPDATE_STATUSES } },
        {
          $set: {
            status: FirmwareUpdateStatus.Failed,
            completedAt: new Date(),
            errorMessage: `no ack after ${pending.downloadCount} downloads`,
          },
        },
      );
      if (failed) await this.recordOutcome(pending, 'failed');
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

    // Geri donus kaydi kanal filtresinden muaftir: admin'in sectigi / cihazin onceki surumu
    // farkli kanalda olabilir ve cihaz yine de ona donmelidir (donanim/bootloader kontrolu gecerli).
    if (!pending.isRollback && firmware.channel !== channel) {
      return { update: false, configHash };
    }

    await this.firmwareUpdateRecordModel.updateOne(
      { _id: pending._id },
      { $set: { lastOfferedAt: new Date() } },
    );

    return {
      update: true,
      version: firmware.version,
      firmwareId: firmware._id.toString(),
      url: `/ota/firmware/${firmware._id.toString()}/download`,
      sha256: firmware.checksum,
      size: firmware.fileSize,
      attempt: pending.attempt,
      forced: true,
      configHash,
    };
  }

  /**
   * Firmware indirme. Cihaz kimligi basliklardan gelir (sir URL'de tasinmaz → loglara dusmez).
   * Cihaz yalnizca KENDISI icin acilmis aktif guncelleme kaydinin firmware'ini indirebilir;
   * baska donanimin / beta kanalinin dosyasina erisemez.
   * `rangeHeader` ile kaldigi yerden devam (HTTP Range) desteklenir.
   */
  async getFirmwareDownload(
    firmwareId: string,
    deviceCode: string | undefined,
    deviceSecret: string | undefined,
    rangeHeader?: string,
  ) {
    const device = await this.deviceAuth.authenticate(deviceCode ?? '', deviceSecret ?? '');

    const firmware = await this.firmwareVersionModel.findById(firmwareId);
    if (!firmware) {
      throw new NotFoundException(ADMIN_FIRMWARE_MESSAGES.error.notFound);
    }

    const size = await this.firmwareStorage.getFileSize(firmware.storageKey);
    const range = parseRangeHeader(rangeHeader, size);
    if (range === null) {
      throw new HttpException(
        MESSAGES.ota.error.invalidRange,
        HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE,
      );
    }

    // Yeni bir indirme baslangici (aralik yok veya 0'dan basliyor) sayilir; devam istekleri sayilmaz
    const isFreshDownload = !range || range.start === 0;
    const record = await this.firmwareUpdateRecordModel.findOneAndUpdate(
      {
        deviceId: device._id,
        firmwareId: firmware._id,
        status: { $in: ACTIVE_UPDATE_STATUSES },
      },
      {
        $set: { status: FirmwareUpdateStatus.InProgress },
        ...(isFreshDownload ? { $inc: { downloadCount: 1 } } : {}),
      },
    );
    if (!record) {
      throw new ForbiddenException(MESSAGES.ota.error.noActiveUpdate);
    }

    const stream = this.firmwareStorage.openReadStream(
      firmware.storageKey,
      range ?? undefined,
    );

    return {
      stream,
      fileName: firmware.fileName,
      size,
      range: range ?? undefined,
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

    if (success) {
      const record = await this.firmwareUpdateRecordModel.findOneAndUpdate(
        {
          deviceId: device._id,
          toVersion: version,
          status: { $in: ACTIVE_UPDATE_STATUSES },
        },
        {
          $set: { status: FirmwareUpdateStatus.Success, completedAt: new Date() },
          $unset: { errorMessage: 1 },
        },
        { returnDocument: 'after' },
      );
      if (!record) return { ok: true };

      const firmware = await this.firmwareVersionModel.findById(record.firmwareId);
      device.currentFirmwareVersion = version;
      if (firmware) {
        device.currentFirmwareId = firmware._id;
      }
      await device.save();
      await this.recordOutcome(record, 'success');
      return { ok: true, attempt: record.attempt };
    }

    const incremented = await this.firmwareUpdateRecordModel.findOneAndUpdate(
      {
        deviceId: device._id,
        toVersion: version,
        status: { $in: ACTIVE_UPDATE_STATUSES },
      },
      { $inc: { attempt: 1 } },
      { returnDocument: 'after' },
    );
    if (!incremented) return { ok: false };

    const attemptMsg = errorMessage?.trim() || `Deneme ${incremented.attempt} başarısız`;

    if (incremented.attempt < MAX_OTA_ATTEMPTS) {
      // Tekrar denenecek — rollout sayaci degismez (kayit hala aktif)
      await this.firmwareUpdateRecordModel.updateOne(
        { _id: incremented._id, attempt: incremented.attempt },
        {
          status: FirmwareUpdateStatus.Pending,
          errorMessage: attemptMsg,
        },
      );
      return { ok: false, retry: true, attempt: incremented.attempt };
    }

    const failed = await this.firmwareUpdateRecordModel.findOneAndUpdate(
      {
        _id: incremented._id,
        attempt: incremented.attempt,
        status: { $in: ACTIVE_UPDATE_STATUSES },
      },
      {
        status: FirmwareUpdateStatus.Failed,
        completedAt: new Date(),
        errorMessage: errorMessage?.trim() || `Maksimum deneme (${MAX_OTA_ATTEMPTS}) aşıldı`,
      },
    );
    // Sayac yalnizca kaydi gercekten kapatan istek icin artar (cift ack cift saymaz)
    if (failed) await this.recordOutcome(incremented, 'failed');
    return { ok: false, retry: false, attempt: incremented.attempt };
  }

  /**
   * Rollout sayacini gunceller. Geri donus kayitlari rollout'un basari/hata sayaclarina
   * girmez (rollout zaten kapanmistir; ilerlemeleri admin detayinda ayrica sayilir).
   */
  private async recordOutcome(
    record: Pick<FirmwareUpdateRecord, 'rolloutId' | 'isRollback'>,
    outcome: 'success' | 'failed',
  ): Promise<void> {
    if (record.isRollback) return;
    await this.rolloutService.recordOutcome(record.rolloutId, outcome);
  }
}
