import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Alarm, AlarmDocument } from '../schemas/alarm.schema';
import { FarmsService } from '../../farms/farms.service';
import { MESSAGES } from '../../../common/messages';

@Injectable()
export class AlarmsService {
  constructor(
    @InjectModel(Alarm.name) private readonly alarmModel: Model<AlarmDocument>,
    private readonly farmsService: FarmsService,
  ) {}

  /** Admin için tüm alarmlar. */
  async findForAdmin() {
    return this.alarmModel
      .find()
      .populate('deviceId', 'deviceCode')
      .populate('farmId', 'name')
      .populate('partnerId', 'name')
      .populate('animalId', 'name earTag')
      .sort({ createdAt: -1 });
  }

  /** Partner için partnere atanmış alarmlar. */
  async findForPartner(partnerId: string) {
    return this.alarmModel
      .find({ partnerId: new Types.ObjectId(partnerId) })
      .populate('deviceId', 'deviceCode')
      .populate('farmId', 'name')
      .populate('animalId', 'name earTag')
      .sort({ createdAt: -1 });
  }

  /** Normal kullanıcı için, kullanıcının çiftliklerine bağlı alarmlar. */
  async findForUser(userId: string, farmId?: string) {
    if (farmId) {
      // Çiftliğin kullanıcıya ait olduğunu doğrula
      await this.farmsService.findOne(farmId, userId);
      return this.alarmModel
        .find({ farmId: new Types.ObjectId(farmId) })
        .populate('deviceId', 'deviceCode')
        .populate('animalId', 'name earTag')
        .sort({ createdAt: -1 });
    } else {
      // Kullanıcının tüm çiftliklerini bul
      const farms = await this.farmsService.findAll(userId);
      const farmIds = farms.map((f) => f._id);
      return this.alarmModel
        .find({ farmId: { $in: farmIds } })
        .populate('deviceId', 'deviceCode')
        .populate('farmId', 'name')
        .populate('animalId', 'name earTag')
        .sort({ createdAt: -1 });
    }
  }

  async findOne(id: string) {
    const alarm = await this.alarmModel.findById(id);
    if (!alarm) {
      throw new NotFoundException(MESSAGES.alarms.error.notFound);
    }
    return alarm;
  }
}
