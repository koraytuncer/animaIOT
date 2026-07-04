import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { AccountType, FirmaStatus } from '@repo/types';
import { Firma, FirmaDocument } from '../firma.schema';
import { User, UserDocument } from '../../auth/user.schema';
import { Device, DeviceDocument } from '../../devices/device.schema';
import {
  CreateFirmDto,
  UpdateFirmDto,
  UpdateFirmInfoDto,
  AssignDevicesDto,
} from '../dto/admin-firms.dto';
import { MESSAGES } from '../../../common/messages';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { CitiesService } from '../../cities/cities.service';

@Injectable()
export class AdminFirmsService {
  constructor(
    @InjectModel(Firma.name) private firmaModel: Model<FirmaDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectConnection() private connection: Connection,
    private readonly citiesService: CitiesService,
  ) {}

  /**
   * Admin firma oluşturur: Firma(Active) + bağlı company User aynı transaction'da.
   * apiKey/webhookSecret sistem üretir, firma giriş yapınca onboarding'i tamamlar.
   */
  async createFirm(dto: CreateFirmDto) {
    const email = dto.email.toLowerCase();
    const existingFirma = await this.firmaModel.findOne({ email });
    const existingUser = await this.userModel.findOne({ email });
    if (existingFirma || existingUser) {
      throw new ConflictException(MESSAGES.auth.error.emailInUse);
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const contactName = `${dto.contactFirstName} ${dto.contactLastName}`.trim();

    return runInTransaction(this.connection, async (session) => {
      const [firma] = await this.firmaModel.create(
        [
          {
            name: dto.name,
            email,
            phone: dto.phone,
            contactName,
            apiKey: `ak_${randomBytes(24).toString('hex')}`,
            webhookSecret: `whsec_${randomBytes(24).toString('hex')}`,
            status: FirmaStatus.Active,
          },
        ],
        { session },
      );

      await this.userModel.create(
        [
          {
            firstName: dto.contactFirstName,
            lastName: dto.contactLastName,
            email,
            phone: dto.phone,
            passwordHash,
            accountType: AccountType.Company,
            firmaId: firma._id,
          },
        ],
        { session },
      );

      return firma.toObject();
    });
  }

  async listFirms() {
    const firmas = await this.firmaModel.find().sort({ createdAt: -1 });
    return Promise.all(
      firmas.map(async (f) => ({
        ...f.toObject(),
        locationLabel: await this.citiesService.resolveLocationLabel(
          f.cityId?.toString(),
          f.districtId?.toString(),
        ),
        deviceCount: await this.deviceModel.countDocuments({
          assignedToFirmId: f._id,
        }),
      })),
    );
  }

  async getFirm(id: string) {
    const firma = await this.firmaModel.findById(id);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    const devices = await this.deviceModel
      .find({ assignedToFirmId: firma._id })
      .sort({ createdAt: -1 });
    const locationLabel = await this.citiesService.resolveLocationLabel(
      firma.cityId?.toString(),
      firma.districtId?.toString(),
    );
    return { firma: { ...firma.toObject(), locationLabel }, devices };
  }

  async approveFirm(id: string) {
    const firma = await this.firmaModel.findByIdAndUpdate(
      id,
      { status: FirmaStatus.Active },
      { returnDocument: 'after' },
    );
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return firma;
  }

  async updateFirm(id: string, dto: UpdateFirmDto) {
    const firma = await this.firmaModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return firma;
  }

  /** Firma temel bilgilerini + bağlı company kullanıcıyı aynı transaction'da günceller. */
  async updateFirmInfo(id: string, dto: UpdateFirmInfoDto) {
    const firma = await this.firmaModel.findById(id);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);

    const newEmail = dto.email?.toLowerCase();
    if (newEmail && newEmail !== firma.email) {
      const clashFirma = await this.firmaModel.findOne({
        email: newEmail,
        _id: { $ne: firma._id },
      });
      const clashUser = await this.userModel.findOne({
        email: newEmail,
        firmaId: { $ne: firma._id },
      });
      if (clashFirma || clashUser) {
        throw new ConflictException(MESSAGES.auth.error.emailInUse);
      }
    }

    const contactName =
      dto.contactFirstName !== undefined || dto.contactLastName !== undefined
        ? `${dto.contactFirstName ?? ''} ${dto.contactLastName ?? ''}`.trim()
        : undefined;

    return runInTransaction(this.connection, async (session) => {
      const firmaUpdate: Record<string, unknown> = {};
      if (dto.name !== undefined) firmaUpdate.name = dto.name;
      if (dto.phone !== undefined) firmaUpdate.phone = dto.phone;
      if (newEmail !== undefined) firmaUpdate.email = newEmail;
      if (contactName !== undefined) firmaUpdate.contactName = contactName;

      const updatedFirma = await this.firmaModel.findByIdAndUpdate<FirmaDocument>(
        id,
        firmaUpdate,
        { returnDocument: 'after', session },
      );

      const userUpdate: Record<string, unknown> = {};
      if (dto.contactFirstName !== undefined) userUpdate.firstName = dto.contactFirstName;
      if (dto.contactLastName !== undefined) userUpdate.lastName = dto.contactLastName;
      if (newEmail !== undefined) userUpdate.email = newEmail;
      if (dto.phone !== undefined) userUpdate.phone = dto.phone;

      if (Object.keys(userUpdate).length > 0) {
        await this.userModel.updateOne(
          { firmaId: firma._id, accountType: AccountType.Company },
          userUpdate,
          { session },
        );
      }

      return updatedFirma;
    });
  }

  async regenerateApiKey(id: string) {
    const firma = await this.firmaModel.findByIdAndUpdate(
      id,
      {
        apiKey: `ak_${randomBytes(24).toString('hex')}`,
        webhookSecret: `whsec_${randomBytes(24).toString('hex')}`,
      },
      { returnDocument: 'after' },
    );
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return { apiKey: firma.apiKey, webhookSecret: firma.webhookSecret };
  }

  async assignDevices(firmaId: string, dto: AssignDevicesDto) {
    const firma = await this.firmaModel.findById(firmaId);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    await this.deviceModel.updateMany(
      { _id: { $in: dto.deviceIds.map((d) => new Types.ObjectId(d)) } },
      {
        $set: { assignedToFirmId: firma._id },
        $unset: { unassignReason: '', unassignedAt: '' },
      },
    );
    return { assigned: dto.deviceIds.length };
  }
}
