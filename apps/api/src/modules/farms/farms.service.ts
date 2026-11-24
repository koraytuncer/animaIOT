import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Farm, FarmDocument } from './farm.schema';
import { Animal, AnimalDocument } from '../animals/animal.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { farmIdScopeFilter } from '../../common/database/farm-scope.util';
import { resolveListWindow } from '../../common/dto/pagination-query.dto';
import { CreateFarmDto, UpdateFarmDto } from './farms.dto';
import { CitiesService } from '../cities/cities.service';
import { MESSAGES } from '../../common/messages';
import { softDeletePatch } from '../../common/database/soft-delete.plugin';

@Injectable()
export class FarmsService {
  constructor(
    @InjectModel(Farm.name) private farmModel: Model<FarmDocument>,
    @InjectModel(Animal.name) private animalModel: Model<AnimalDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    private citiesService: CitiesService,
  ) {}

  private async assertLocation(input: {
    cityId: string;
    districtId?: string;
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

  private async resolveCountryCode(cityId: string): Promise<string> {
    const countryCode =
      await this.citiesService.getCountryCodeByCityId(cityId);
    if (!countryCode) {
      throw new BadRequestException(MESSAGES.farms.error.invalidCountry);
    }
    return countryCode;
  }

  async findAll(userId: string) {
    return this.farmModel.find(this.userIdFilter(userId)).limit(resolveListWindow().limit);
  }

  async findOne(id: string, userId: string) {
    const farm = await this.farmModel.findById(id);
    // Baskasinin ciftligi de 'bulunamadi' doner — 403/404 farki id varlik bilgisini sizdirir
    if (!farm || farm.userId.toString() !== userId)
      throw new NotFoundException(MESSAGES.farms.error.notFound);
    return farm;
  }

  async getUserFarmIds(userId: string): Promise<Types.ObjectId[]> {
    const farms = await this.farmModel.find(this.userIdFilter(userId)).select('_id');
    return farms.map((farm) => farm._id);
  }

  async create(userId: string, dto: CreateFarmDto) {
    await this.assertLocation(dto);
    const countryCode = await this.resolveCountryCode(dto.cityId);
    return this.farmModel.create({
      userId: new Types.ObjectId(userId),
      name: dto.name,
      countryCode,
      cityId: dto.cityId,
      districtId: dto.districtId ?? undefined,
    });
  }

  async update(id: string, userId: string, dto: UpdateFarmDto) {
    const farm = await this.findOne(id, userId);
    const cityId = dto.cityId ?? farm.cityId.toString();
    const districtId =
      dto.districtId !== undefined
        ? dto.districtId
        : farm.districtId?.toString();

    if (dto.cityId !== undefined || dto.districtId !== undefined) {
      await this.assertLocation({ cityId, districtId });
    }

    const update: Record<string, unknown> = {};
    if (dto.name !== undefined) update.name = dto.name;
    if (dto.cityId !== undefined) {
      update.cityId = dto.cityId;
      update.countryCode = await this.resolveCountryCode(dto.cityId);
    }
    if (dto.districtId !== undefined) {
      update.districtId = dto.districtId ?? undefined;
    }

    return this.farmModel.findByIdAndUpdate(id, update, { returnDocument: 'after' });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);

    // Bagli hayvan veya cihaz varken silme reddedilir: aksi halde hayvanlar gorunmez olur,
    // cihazlar ise silinmis ciftlige bagli kalip kimse tarafindan yeniden eslestirilemez.
    const scope = farmIdScopeFilter(id);
    const [hasAnimals, hasDevices] = await Promise.all([
      this.animalModel.exists(scope),
      this.deviceModel.exists(scope),
    ]);
    if (hasAnimals || hasDevices) {
      throw new ConflictException(MESSAGES.farms.error.hasChildren);
    }

    // Soft delete — kayit korunur, sorgulardan otomatik dislanir
    await this.farmModel.findByIdAndUpdate(id, softDeletePatch(userId));
  }

  /** Eski kayitlarda string kalmis userId'leri de kapsar. */
  private userIdFilter(userId: string) {
    const objectId = new Types.ObjectId(userId);
    return { userId: { $in: [objectId, userId] } };
  }
}
