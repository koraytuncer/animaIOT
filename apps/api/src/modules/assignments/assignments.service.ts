import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Assignment, AssignmentDocument } from './assignment.schema';
import { CreateAssignmentDto } from './assignments.dto';

@Injectable()
export class AssignmentsService {
  constructor(
    @InjectModel(Assignment.name)
    private assignmentModel: Model<AssignmentDocument>,
  ) {}

  async findByAnimal(animalId: string) {
    return this.assignmentModel
      .find({ animalId: new Types.ObjectId(animalId) })
      .sort({ startDate: -1 });
  }

  async findOne(id: string) {
    const assignment = await this.assignmentModel.findById(id);
    if (!assignment) throw new NotFoundException('Assignment not found');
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

  async create(dto: CreateAssignmentDto) {
    const animalId = new Types.ObjectId(dto.animalId);
    const deviceId = new Types.ObjectId(dto.deviceId);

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

  async endAssignment(id: string) {
    const assignment = await this.findOne(id);
    if (assignment.endDate) return assignment;
    return this.assignmentModel.findByIdAndUpdate(
      id,
      { endDate: new Date() },
      { new: true },
    );
  }
}
