import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Farm, FarmDocument } from './farm.schema';
import { CreateFarmDto, UpdateFarmDto } from './farms.dto';
import { CitiesService } from '../cities/cities.service';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class FarmsService {
  constructor(
    @InjectModel(Farm.name) private farmModel: Model<FarmDocument>,
    private citiesService: CitiesService,
  ) {}

  private async assertLocation(input: {
    cityCode: string;
    districtCode?: string;
  }) {
    try {
      await this.citiesService.assertLocation(input);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'INVALID_LOCATION';
      const messages: Record<string, string> = {
        INVALID_CITY: MESSAGES.farms.error.invalidCity,
        INVALID_DISTRICT: MESSAGES.farms.error.invalidDistrict,
      };
      throw new BadRequestException(
        messages[code] ?? MESSAGES.farms.error.invalidLocation,
      );
    }
  }

  async findAll(userId: string) {
    return this.farmModel.find({ userId: new Types.ObjectId(userId) });
  }

  /** Sahiplik doğrulamasının tek kapısı: çiftlik yoksa 404, başkasınınsa 403. */
  async findOne(id: string, userId: string) {
    const farm = await this.farmModel.findById(id);
    if (!farm) throw new NotFoundException(MESSAGES.farms.error.notFound);
    if (farm.userId.toString() !== userId)
      throw new ForbiddenException(MESSAGES.common.forbidden);
    return farm;
  }

  /** Diğer modüllerin tenant filtrelerinde kullandığı çiftlik id listesi. */
  async getUserFarmIds(userId: string): Promise<Types.ObjectId[]> {
    const farms = await this.farmModel
      .find({ userId: new Types.ObjectId(userId) })
      .select('_id');
    return farms.map((farm) => farm._id);
  }

  async create(userId: string, dto: CreateFarmDto) {
    await this.assertLocation(dto);
    return this.farmModel.create({
      userId: new Types.ObjectId(userId),
      ...dto,
    });
  }

  async update(id: string, userId: string, dto: UpdateFarmDto) {
    const farm = await this.findOne(id, userId);
    const cityCode = dto.cityCode ?? farm.cityCode;
    const districtCode =
      dto.districtCode !== undefined ? dto.districtCode : farm.districtCode;

    if (dto.cityCode !== undefined || dto.districtCode !== undefined) {
      await this.assertLocation({ cityCode, districtCode });
    }

    return this.farmModel.findByIdAndUpdate(id, dto, { new: true });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    await this.farmModel.findByIdAndDelete(id);
  }
}
