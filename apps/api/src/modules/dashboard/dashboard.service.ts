import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Animal, AnimalDocument } from '../animals/animal.schema';
import {
  Assignment,
  AssignmentDocument,
} from '../assignments/assignment.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { FarmsService } from '../farms/farms.service';
import { userFarmIdsScopeFilter } from '../../common/database/farm-scope.util';
import type { DashboardSummary } from './dashboard.types';

interface StatusCount {
  _id: string;
  count: number;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
    private farmsService: FarmsService,
  ) {}

  async getSummary(userId: string, farmId?: string): Promise<DashboardSummary> {
    let farmIds: Types.ObjectId[];
    if (farmId) {
      // Sahiplik doğrulaması — başkasının çiftliği için 404 fırlatır
      const farm = await this.farmsService.findOne(farmId, userId);
      farmIds = [farm._id];
    } else {
      farmIds = await this.farmsService.getUserFarmIds(userId);
    }

    // aggregate() Mongoose cast'i ve soft-delete plugin'ini atlar:
    // farmId değerleri ObjectId (+ eski string kayıtlar) olarak verilir, silinmişler elle dışlanır.
    const farmFilter = { ...userFarmIdsScopeFilter(farmIds), deletedAt: null };

    const farmDeviceIds = await this.deviceModel
      .find(farmFilter)
      .distinct('_id');

    const farmCount = farmIds.length;

    const animalCounts: StatusCount[] =
      await this.animalModel.aggregate<StatusCount>([
        { $match: farmFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);

    const deviceCounts: StatusCount[] =
      await this.deviceModel.aggregate<StatusCount>([
        { $match: farmFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);

    const activeAssignments = await this.assignmentModel.countDocuments({
      deviceId: { $in: farmDeviceIds },
      endDate: null,
    });

    const statusMap: Record<string, number> = {};
    let totalAnimals = 0;
    for (const row of animalCounts) {
      statusMap[row._id] = row.count;
      totalAnimals += row.count;
    }

    let totalDevices = 0;
    let onlineDevices = 0;
    for (const row of deviceCounts) {
      totalDevices += row.count;
      if (row._id === 'online') onlineDevices = row.count;
    }

    return {
      farms: { total: farmCount },
      animals: {
        total: totalAnimals,
        active: statusMap['active'] ?? 0,
        sick: statusMap['sick'] ?? 0,
        sold: statusMap['sold'] ?? 0,
        dead: statusMap['dead'] ?? 0,
      },
      devices: {
        total: totalDevices,
        online: onlineDevices,
      },
      assignments: { active: activeAssignments },
      healthDistribution: [
        { status: 'active', count: statusMap['active'] ?? 0 },
        { status: 'sick', count: statusMap['sick'] ?? 0 },
        { status: 'sold', count: statusMap['sold'] ?? 0 },
        { status: 'dead', count: statusMap['dead'] ?? 0 },
      ],
    };
  }
}
