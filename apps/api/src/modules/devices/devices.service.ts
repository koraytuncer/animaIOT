import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Device, DeviceDocument, DeviceStatus } from './device.schema';
import { ClaimDeviceDto, CreateDeviceDto, UpdateDeviceDto } from './dto/devices.dto';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { FarmsService } from '../farms/farms.service';
import { MESSAGES } from '../../common/messages';
import { issueDeviceSecret } from './utils/device-secret.util';
import { isPairingCodeValid } from './utils/pairing-code.util';
import {
  farmIdScopeFilter,
  refIdIn,
  userFarmIdsScopeFilter,
} from '../../common/database/farm-scope.util';
import { resolveListWindow } from '../../common/dto/pagination-query.dto';

@Injectable()
export class DevicesService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
    private farmsService: FarmsService,
  ) {}

  async findAll(userId: string, farmId?: string) {
    if (farmId) {
      await this.farmsService.findOne(farmId, userId);
      return this.deviceModel
        .find(farmIdScopeFilter(farmId))
        .select('-deviceSecret -pairingCode')
        .limit(resolveListWindow().limit);
    }
    const farmIds = await this.farmsService.getUserFarmIds(userId);
    return this.deviceModel
      .find(userFarmIdsScopeFilter(farmIds))
      .select('-deviceSecret -pairingCode')
      .limit(resolveListWindow().limit);
  }

  /** Sahiplik doğrulamalı tekil erişim — diğer modüller de bunu kullanır. */
  async findOne(id: string, userId: string) {
    const device = await this.deviceModel.findById(id).select('-deviceSecret -pairingCode');
    if (!device || !device.farmId) {
      throw new NotFoundException(MESSAGES.devices.error.notFound);
    }
    await this.farmsService.findOne(device.farmId.toString(), userId);
    return device;
  }

  async findByCode(deviceCode: string) {
    return this.deviceModel.findOne({ deviceCode });
  }

  async create(userId: string, dto: CreateDeviceDto) {
    await this.farmsService.findOne(dto.farmId, userId);
    const { raw, hash } = issueDeviceSecret();
    const device = await this.deviceModel.create({
      ...dto,
      farmId: new Types.ObjectId(dto.farmId),
      status: dto.status ?? DeviceStatus.Offline,
      deviceSecret: hash,
    });
    // Ham secret yalnizca olusturma yanitinda bir kez doner; hash ve pairingCode donmez
    const created = device.toObject() as unknown as Record<string, unknown>;
    delete created.pairingCode;
    return { ...created, deviceSecret: raw };
  }

  /** Satın alınan / envanterdeki cihazi ciftlige baglar; yeni kayit olusturmaz. */
  async claim(userId: string, dto: ClaimDeviceDto) {
    await this.farmsService.findOne(dto.farmId, userId);
    // pairingCode semada select:false — dogrulama icin acikca istenir
    const device = await this.deviceModel
      .findOne({ deviceCode: dto.deviceCode })
      .select('+pairingCode');
    if (!device || !isPairingCodeValid(device.pairingCode, dto.pairingCode)) {
      throw new BadRequestException(MESSAGES.devices.error.invalidPairingCode);
    }
    if (device.farmId) {
      throw new BadRequestException(MESSAGES.devices.error.alreadyClaimed);
    }
    // Kosullu guncelleme: cihaz hala sahipsizse ve kod degismediyse baglanir —
    // es zamanli iki gecerli claim'den yalnizca biri kazanir.
    const claimed = await this.deviceModel
      .findOneAndUpdate(
        { _id: device._id, farmId: null, pairingCode: device.pairingCode },
        {
          $set: { farmId: new Types.ObjectId(dto.farmId) },
          $unset: { pairingCode: 1 },
        },
        { returnDocument: 'after' },
      )
      .select('-deviceSecret -pairingCode');
    if (!claimed) {
      throw new BadRequestException(MESSAGES.devices.error.alreadyClaimed);
    }
    return claimed;
  }

  async update(id: string, userId: string, dto: UpdateDeviceDto) {
    const existing = await this.findOne(id, userId);
    const { farmId, ...rest } = dto;
    const updates: Record<string, unknown> = { ...rest };
    if (farmId && existing.farmId?.toString() !== farmId) {
      // Devredilen çiftlik de aynı kullanıcıya ait olmalı
      await this.farmsService.findOne(farmId, userId);
      // Aktif ataması olan cihaz başka çiftliğe taşınamaz (hayvan eski çiftlikte kalır)
      const hasActiveAssignment = await this.assignmentModel.exists({
        deviceId: refIdIn(id),
        endDate: null,
      });
      if (hasActiveAssignment) {
        throw new BadRequestException(MESSAGES.devices.error.hasActiveAssignment);
      }
      updates.farmId = new Types.ObjectId(farmId);
    }
    return this.deviceModel
      .findByIdAndUpdate(id, updates, { returnDocument: 'after' })
      .select('-deviceSecret -pairingCode');
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    const hasActiveAssignment = await this.assignmentModel.exists({
      deviceId: refIdIn(id),
      endDate: null,
    });
    if (hasActiveAssignment) {
      throw new BadRequestException(MESSAGES.devices.error.hasActiveAssignment);
    }
    // Ciftlikten cikar — envanter kaydi korunur, baska ciftlik tekrar claim edebilir
    await this.deviceModel.findByIdAndUpdate(id, { $unset: { farmId: 1 } });
  }

  async updateLastSeen(deviceCode: string) {
    return this.deviceModel.findOneAndUpdate(
      { deviceCode },
      { lastSeenAt: new Date(), status: 'online' },
      { returnDocument: 'after' },
    );
  }
}
