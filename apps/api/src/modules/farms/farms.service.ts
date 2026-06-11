import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Farm, FarmDocument } from './farm.schema';
import { CreateFarmDto, UpdateFarmDto } from './farms.dto';

@Injectable()
export class FarmsService {
  constructor(@InjectModel(Farm.name) private farmModel: Model<FarmDocument>) {}

  async findAll(userId: string) {
    return this.farmModel.find({ userId: new Types.ObjectId(userId) });
  }

  async findOne(id: string, userId: string) {
    const farm = await this.farmModel.findById(id);
    if (!farm) throw new NotFoundException('Farm not found');
    if (farm.userId.toString() !== userId) throw new ForbiddenException();
    return farm;
  }

  async create(userId: string, dto: CreateFarmDto) {
    return this.farmModel.create({
      userId: new Types.ObjectId(userId),
      ...dto,
    });
  }

  async update(id: string, userId: string, dto: UpdateFarmDto) {
    await this.findOne(id, userId);
    return this.farmModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    await this.farmModel.findByIdAndDelete(id);
  }
}
