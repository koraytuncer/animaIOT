import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Assignment, AssignmentDocument } from './assignment.schema';
import { CreateAssignmentDto } from './assignments.dto';
import { AnimalsService } from '../animals/animals.service';
import { DevicesService } from '../devices/devices.service';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class AssignmentsService {
  constructor(
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
    private animalsService: AnimalsService,
    private devicesService: DevicesService,
  ) {}

  async findByAnimal(animalId: string, userId: string) {
    await this.animalsService.findOne(animalId, userId);
    return this.assignmentModel
      .find({ animalId: new Types.ObjectId(animalId) })
      .sort({ startDate: -1 });
  }

  /** Kullanıcının cihazlarındaki tüm aktif atamalar (cihaz listesi ekranı için). */
  async findActiveForUser(userId: string) {
    const devices = await this.devicesService.findAll(userId);
    return this.assignmentModel.find({
      deviceId: { $in: devices.map((device) => device._id) },
      endDate: null,
    });
  }

  async findOne(id: string, userId: string) {
    const assignment = await this.assignmentModel.findById(id);
    if (!assignment)
      throw new NotFoundException(MESSAGES.assignments.error.notFound);
    // Sahiplik atamanın hayvanı üzerinden doğrulanır
    await this.animalsService.findOne(assignment.animalId.toString(), userId);
    return assignment;
  }

  async getActiveDeviceForAnimal(
    animalId: string,
  ): Promise<Types.ObjectId | null> {
    const assignment = await this.assignmentModel.findOne({
      animalId: new Types.ObjectId(animalId),
      endDate: null,
    });
    return assignment?.deviceId ?? null;
  }

  async create(userId: string, dto: CreateAssignmentDto) {
    const animal = await this.animalsService.findOne(dto.animalId, userId);
    const device = await this.devicesService.findOne(dto.deviceId, userId);

    if (!device.farmId.equals(animal.farmId)) {
      throw new BadRequestException(MESSAGES.assignments.error.differentFarm);
    }

    const animalId = new Types.ObjectId(dto.animalId);
    const deviceId = new Types.ObjectId(dto.deviceId);

    // Cihaz başka bir atamada aktifse sessizce devralma — reddet
    const activeForDevice = await this.assignmentModel.findOne({
      deviceId,
      endDate: null,
    });
    if (activeForDevice) {
      throw new ConflictException(
        activeForDevice.animalId.equals(animalId)
          ? MESSAGES.assignments.error.alreadyAssigned
          : MESSAGES.assignments.error.deviceBusy,
      );
    }

    // Hayvanın mevcut aktif atamasını kapat
    await this.assignmentModel.updateMany(
      { animalId, endDate: null },
      { endDate: new Date() },
    );

    return this.assignmentModel.create({
      animalId,
      deviceId,
      startDate: new Date(),
    });
  }

  async endAssignment(id: string, userId: string) {
    const assignment = await this.findOne(id, userId);
    if (assignment.endDate) return assignment;
    return this.assignmentModel.findByIdAndUpdate(
      id,
      { endDate: new Date() },
      { new: true },
    );
  }
}
