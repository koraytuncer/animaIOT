import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Animal, AnimalDocument } from '../animals/animal.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { FarmsService } from '../farms/farms.service';
import type { DashboardSummary } from './dashboard.types';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    private farmsService: FarmsService,
  ) {}

  async getSummary(userId: string, farmId?: string): Promise<DashboardSummary> {
    const farmIds = farmId
      ? [new Types.ObjectId(farmId)]
      : await this.farmsService.getUserFarmIds(userId);

    const farmFilter = { farmId: { $in: farmIds } };

    const [
      farmCount,
      animalCounts,
      deviceCounts,
      activeAssignments,
    ] = await Promise.all([
      farmIds.length,
      this.animalModel.aggregate([
        { $match: farmFilter },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      this.deviceModel.aggregate([
        { $match: farmFilter },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      this.assignmentModel.countDocuments({
        deviceId: {
          $in: await this.deviceModel
            .find(farmFilter)
            .distinct('_id'),
        },
        endDate: null,
      }),
    ]);

    const statusMap: Record<string, number> = {};
    let totalAnimals = 0;
    for (const { _id, count } of animalCounts) {
      statusMap[_id] = count;
      totalAnimals += count;
    }

    let totalDevices = 0;
    let onlineDevices = 0;
    for (const { _id, count } of deviceCounts) {
      totalDevices += count;
      if (_id === 'online') onlineDevices = count;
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
