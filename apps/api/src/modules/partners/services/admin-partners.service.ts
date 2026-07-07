import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType, PartnerStatus } from '@repo/types';
import { Partner, PartnerDocument } from '../partner.schema';
import { User, UserDocument } from '../../auth/user.schema';
import { Device, DeviceDocument } from '../../devices/device.schema';
import {
  CreatePartnerDto,
  UpdatePartnerDto,
  UpdatePartnerInfoDto,
  AssignDevicesDto,
} from '../dto/admin-partners.dto';
import { MESSAGES } from '../../../common/messages';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { CitiesService } from '../../cities/cities.service';
import { PartnerCredentialsService } from './partner-credentials.service';
import { withAdminDeviceListPopulates } from '../../devices/utils/admin-device-list.util';

@Injectable()
export class AdminPartnersService {
  constructor(
    @InjectModel(Partner.name) private partnerModel: Model<PartnerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectConnection() private connection: Connection,
    private readonly citiesService: CitiesService,
    private readonly partnerCredentials: PartnerCredentialsService,
  ) {}

  async createPartner(dto: CreatePartnerDto) {
    const email = dto.email.toLowerCase();
    const existingPartner = await this.partnerModel.findOne({ email });
    const existingUser = await this.userModel.findOne({ email });
    if (existingPartner || existingUser) {
      throw new ConflictException(MESSAGES.auth.error.emailInUse);
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const contactName = `${dto.contactFirstName} ${dto.contactLastName}`.trim();
    const credentials = this.partnerCredentials.issue();

    return runInTransaction(this.connection, async (session) => {
      const [partner] = await this.partnerModel.create(
        [
          {
            name: dto.name,
            email,
            phone: dto.phone,
            contactName,
            ...credentials.stored,
            status: PartnerStatus.Active,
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
            partnerId: partner._id,
          },
        ],
        { session },
      );

      return {
        ...partner.toObject(),
        apiKey: credentials.rawApiKey,
        webhookSecret: credentials.rawWebhookSecret,
      };
    });
  }

  async listPartners() {
    const partners = await this.partnerModel.find().sort({ createdAt: -1 });
    return Promise.all(
      partners.map(async (p) => ({
        ...p.toObject(),
        apiKey: this.partnerCredentials.maskApiKey(p.apiKeyHint),
        webhookSecret: this.partnerCredentials.maskWebhookSecret(p.webhookSecretHint),
        locationLabel: await this.citiesService.resolveLocationLabel(
          p.cityId?.toString(),
          p.districtId?.toString(),
        ),
        deviceCount: await this.deviceModel.countDocuments({
          assignedToPartnerId: p._id,
        }),
      })),
    );
  }

  async getPartner(id: string) {
    const partner = await this.partnerModel.findById(id);
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    const devices = await withAdminDeviceListPopulates(
      this.deviceModel.find({ assignedToPartnerId: partner._id }).sort({ createdAt: -1 }),
    );
    const locationLabel = await this.citiesService.resolveLocationLabel(
      partner.cityId?.toString(),
      partner.districtId?.toString(),
    );
    return {
      partner: {
        ...partner.toObject(),
        apiKey: this.partnerCredentials.maskApiKey(partner.apiKeyHint),
        webhookSecret: this.partnerCredentials.maskWebhookSecret(partner.webhookSecretHint),
        locationLabel,
      },
      devices,
    };
  }

  async approvePartner(id: string) {
    const partner = await this.partnerModel.findByIdAndUpdate(
      id,
      { status: PartnerStatus.Active },
      { returnDocument: 'after' },
    );
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    return partner;
  }

  async updatePartner(id: string, dto: UpdatePartnerDto) {
    const partner = await this.partnerModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    return partner;
  }

  async updatePartnerInfo(id: string, dto: UpdatePartnerInfoDto) {
    const partner = await this.partnerModel.findById(id);
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);

    const newEmail = dto.email?.toLowerCase();
    if (newEmail && newEmail !== partner.email) {
      const clashPartner = await this.partnerModel.findOne({
        email: newEmail,
        _id: { $ne: partner._id },
      });
      const clashUser = await this.userModel.findOne({
        email: newEmail,
        partnerId: { $ne: partner._id },
      });
      if (clashPartner || clashUser) {
        throw new ConflictException(MESSAGES.auth.error.emailInUse);
      }
    }

    const contactName =
      dto.contactFirstName !== undefined || dto.contactLastName !== undefined
        ? `${dto.contactFirstName ?? ''} ${dto.contactLastName ?? ''}`.trim()
        : undefined;

    return runInTransaction(this.connection, async (session) => {
      const partnerUpdate: Record<string, unknown> = {};
      if (dto.name !== undefined) partnerUpdate.name = dto.name;
      if (dto.phone !== undefined) partnerUpdate.phone = dto.phone;
      if (newEmail !== undefined) partnerUpdate.email = newEmail;
      if (contactName !== undefined) partnerUpdate.contactName = contactName;

      const updatedPartner = await this.partnerModel.findByIdAndUpdate<PartnerDocument>(
        id,
        partnerUpdate,
        { returnDocument: 'after', session },
      );

      const userUpdate: Record<string, unknown> = {};
      if (dto.contactFirstName !== undefined) userUpdate.firstName = dto.contactFirstName;
      if (dto.contactLastName !== undefined) userUpdate.lastName = dto.contactLastName;
      if (newEmail !== undefined) userUpdate.email = newEmail;
      if (dto.phone !== undefined) userUpdate.phone = dto.phone;

      if (Object.keys(userUpdate).length > 0) {
        await this.userModel.updateOne(
          { partnerId: partner._id, accountType: AccountType.Company },
          userUpdate,
          { session },
        );
      }

      return updatedPartner;
    });
  }

  async regenerateApiKey(id: string) {
    const apiKey = this.partnerCredentials.issueApiKey();

    return runInTransaction(this.connection, async (session) => {
      const partner = await this.partnerModel.findByIdAndUpdate(
        id,
        apiKey.stored,
        { returnDocument: 'after', session },
      );
      if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
      return { apiKey: apiKey.rawApiKey };
    });
  }

  async assignDevices(partnerId: string, dto: AssignDevicesDto) {
    const partner = await this.partnerModel.findById(partnerId);
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);

    const deviceIds = dto.deviceIds.map((id) => new Types.ObjectId(id));
    const devices = await this.deviceModel.find({ _id: { $in: deviceIds } });
    if (devices.length !== deviceIds.length) {
      throw new NotFoundException(MESSAGES.devices.error.notFound);
    }

    const claimedByFarmer = devices.some((device) => device.farmId);
    if (claimedByFarmer) {
      throw new BadRequestException(MESSAGES.devices.error.alreadyClaimed);
    }

    await this.deviceModel.updateMany(
      { _id: { $in: deviceIds } },
      {
        $set: { assignedToPartnerId: partner._id },
        $unset: { unassignReason: '', unassignedAt: '' },
      },
    );
    return { assigned: dto.deviceIds.length };
  }
}
