import { ConflictException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { Device, DeviceDocument } from '../device.schema';
import { Animal, AnimalDocument } from '../../animals/animal.schema';
import { Assignment, AssignmentDocument } from '../../assignments/assignment.schema';
import { MESSAGES } from '../../../common/messages';
import { DeviceConfigService } from './device-config.service';
import { issueDeviceSecret } from '../utils/device-secret.util';
import { issuePairingCode } from '../utils/pairing-code.util';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';
import {
  AdminBulkCreateDeviceDto,
  AdminCreateDeviceDto,
  AdminUpdateDeviceDto,
  BulkDeviceConfigDto,
  DeviceConfigDto,
  FirmwareUpdateDto,
  UnassignDeviceDto,
} from '../dto/admin-device.dto';
import { withAdminDeviceListPopulates } from '../utils/admin-device-list.util';
import {
  resolveListWindow,
  type PaginationQueryDto,
} from '../../../common/dto/pagination-query.dto';

@Injectable()
export class AdminDevicesService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
    @InjectConnection() private connection: Connection,
    private readonly deviceConfigService: DeviceConfigService,
  ) {}

  async listDevices(query?: PaginationQueryDto) {
    const { skip, limit } = resolveListWindow(query);
    return withAdminDeviceListPopulates(
      this.deviceModel.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    );
  }

  async createDevice(dto: AdminCreateDeviceDto) {
    const { raw: secretRaw, hash: secretHash } = issueDeviceSecret();
    const { raw: pairingRaw, hash: pairingHash } = await this.issueUniquePairingCode();
    const device = await this.deviceModel.create({
      deviceCode: dto.deviceCode,
      hardwareId: dto.hardwareId,
      status: dto.status || 'offline',
      hardwareType: dto.hardwareType,
      assignedToPartnerId: dto.assignedToPartnerId ?? undefined,
      targetEndpoint: dto.targetEndpoint,
      deviceSecret: secretHash,
      pairingCode: pairingHash,
    });
    return { ...device.toObject(), deviceSecret: secretRaw, pairingCode: pairingRaw };
  }

  async bulkCreateDevices(dto: AdminBulkCreateDeviceDto) {
    const { prefix, batchCode, count, assignedToPartnerId, hardwareType, targetEndpoint } = dto;

    const existingDevices = await this.deviceModel.find(
      { deviceCode: new RegExp(`^${prefix}-${batchCode}-\\d+$`) },
      { deviceCode: 1 },
    );

    let maxNum = 0;
    for (const device of existingDevices) {
      const parts = device.deviceCode.split('-');
      const numStr = parts[parts.length - 1];
      const num = parseInt(numStr, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }

    const startIndex = maxNum + 1;
    const devicesToCreate: Array<Record<string, unknown>> = [];
    const issuedCredentials: {
      deviceCode: string;
      deviceSecret: string;
      pairingCode: string;
    }[] = [];

    for (let i = 0; i < count; i++) {
      const currentNum = startIndex + i;
      const paddedNum = String(currentNum).padStart(4, '0');
      const deviceCode = `${prefix}-${batchCode}-${paddedNum}`;
      const { raw: secretRaw, hash: secretHash } = issueDeviceSecret();
      const { raw: pairingRaw, hash: pairingHash } = await this.issueUniquePairingCode();

      devicesToCreate.push({
        deviceCode,
        status: 'offline',
        assignedToPartnerId: assignedToPartnerId ?? undefined,
        hardwareType,
        targetEndpoint,
        deviceSecret: secretHash,
        pairingCode: pairingHash,
      });
      issuedCredentials.push({
        deviceCode,
        deviceSecret: secretRaw,
        pairingCode: pairingRaw,
      });
    }

    const inserted = await this.deviceModel.insertMany(devicesToCreate);
    // Hash'ler yanita girmez — ham kimlik bilgileri yalnizca issuedCredentials'ta bir kez doner
    const devices = (inserted as unknown as DeviceDocument[]).map((doc) => {
      const plain = doc.toObject() as unknown as Record<string, unknown>;
      delete plain.deviceSecret;
      delete plain.pairingCode;
      return plain;
    });
    return { devices, issuedCredentials };
  }

  async getDevice(id: string) {
    const device = await this.deviceModel
      .findById(id)
      .select('-deviceSecret -pairingCode')
      .populate('assignedToPartnerId', 'name email')
      .populate('farmId', 'name')
      .populate('configProfileId', 'profileName updatePolicy updateChannel');
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);

    const activeAssignment = await this.assignmentModel.findOne({
      deviceId: device._id,
      endDate: null,
    });
    let animal: { earTag: string; name?: string } | null = null;
    if (activeAssignment) {
      const a = await this.animalModel.findById(activeAssignment.animalId);
      if (a) animal = { earTag: a.earTag, name: a.name };
    }

    return { device, animal };
  }

  async updateDevice(id: string, dto: AdminUpdateDeviceDto) {
    const existing = await this.deviceModel.findById(id);
    if (!existing) throw new NotFoundException(MESSAGES.devices.error.notFound);

    const updates = this.normalizeDeviceFields(dto);
    if (dto.assignedToPartnerId) {
      if (existing.farmId) {
        throw new BadRequestException(MESSAGES.devices.error.alreadyClaimed);
      }
      updates.assignedToPartnerId = dto.assignedToPartnerId;
    }
    if (dto.currentFirmwareId) {
      updates.currentFirmwareId = dto.currentFirmwareId;
    }
    const device = await this.deviceModel.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
    });
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async removeDevice(id: string) {
    await runInTransaction(this.connection, async (session) => {
      const device = await this.deviceModel.findById(id).session(session);
      if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);

      const activeAssignment = await this.assignmentModel
        .findOne({ deviceId: device._id, endDate: null })
        .session(session);
      if (activeAssignment) {
        throw new ConflictException(MESSAGES.devices.error.hasActiveAssignment);
      }

      // Soft delete — kayit korunur, sorgulardan otomatik dislanir
      await this.deviceModel.findByIdAndUpdate(id, softDeletePatch(), { session });
    });
  }

  async bulkRemoveDevices(ids: string[]) {
    const objectIds = ids.map((id) => new Types.ObjectId(id));

    const activeAssignments = await this.assignmentModel
      .find({ deviceId: { $in: objectIds }, endDate: null })
      .select('deviceId');
    const blockedIds = new Set(activeAssignments.map((a) => a.deviceId.toString()));

    const deletableIds = objectIds.filter((id) => !blockedIds.has(id.toString()));
    let deletedCount = 0;
    if (deletableIds.length > 0) {
      await runInTransaction(this.connection, async (session) => {
        // Soft delete — kayitlar korunur, sorgulardan otomatik dislanir
        const result = await this.deviceModel.updateMany(
          { _id: { $in: deletableIds } },
          softDeletePatch(),
          { session },
        );
        deletedCount = result.modifiedCount ?? 0;
      });
    }

    return { deletedCount, failedIds: Array.from(blockedIds) };
  }

  async updateConfig(id: string, dto: DeviceConfigDto) {
    return this.deviceConfigService.applyToDevice(id, dto);
  }

  async updateFirmware(id: string, dto: FirmwareUpdateDto) {
    const device = await this.deviceModel.findByIdAndUpdate(
      id,
      { currentFirmwareVersion: dto.firmwareVersion },
      { returnDocument: 'after' },
    );
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  async bulkUpdateConfig(dto: BulkDeviceConfigDto) {
    return this.deviceConfigService.applyBulk(dto);
  }

  async unassignFromPartner(deviceId: string, dto: UnassignDeviceDto) {
    const device = await this.deviceModel.findById(deviceId);
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    if (!device.assignedToPartnerId) {
      throw new NotFoundException(MESSAGES.devices.error.notAssignedToPartner);
    }

    device.assignedToPartnerId = undefined;
    if (dto.reason) device.unassignReason = dto.reason;
    device.unassignedAt = new Date();
    await device.save();

    return device;
  }

  private normalizeDeviceFields(dto: AdminUpdateDeviceDto): Record<string, unknown> {
    const updates: Record<string, unknown> = { ...dto };

    if (dto.firmwareVersion !== undefined) {
      updates.currentFirmwareVersion = dto.firmwareVersion;
      delete updates.firmwareVersion;
    }
    if (dto.firmwareMode !== undefined) {
      updates.updatePolicy = dto.firmwareMode;
      delete updates.firmwareMode;
    }
    if (dto.updatePolicy !== undefined) {
      updates.updatePolicy = dto.updatePolicy;
    }

    return updates;
  }

  private async issueUniquePairingCode(): Promise<{ raw: string; hash: string }> {
    for (let attempt = 0; attempt < 20; attempt++) {
      const issued = issuePairingCode();
      const exists = await this.deviceModel.exists({ pairingCode: issued.hash });
      if (!exists) return issued;
    }
    throw new ConflictException(MESSAGES.devices.error.pairingCodeExhausted);
  }
}
