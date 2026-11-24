import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import {
  AccountType,
  PartnerStatus,
  DEVICE_PROTOCOL_VALUES,
  DEVICE_TARGET_TYPE_VALUES,
  FIRMWARE_MODE_VALUES,
  UPDATE_POLICY_VALUES,
} from '@repo/types';
import { Partner, PartnerDocument, type PartnerDeviceDefaults } from '../partner.schema';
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
import {
  resolveListWindow,
  type PaginationQueryDto,
} from '../../../common/dto/pagination-query.dto';
import { CitiesService } from '../../cities/cities.service';
import { RefreshTokenService } from '../../auth/refresh-token.service';
import { BCRYPT_ROUNDS } from '../../auth/password.util';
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
    private readonly refreshTokenService: RefreshTokenService,
  ) {}

  async createPartner(dto: CreatePartnerDto) {
    const email = dto.email.toLowerCase();
    const existingPartner = await this.partnerModel.findOne({ email });
    const existingUser = await this.userModel.findOne({ email });
    if (existingPartner || existingUser) {
      throw new ConflictException(MESSAGES.auth.error.emailInUse);
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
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

      // Ham anahtar/secret yalnızca oluşturma yanıtında bir kez döner
      return {
        ...partner.toObject(),
        apiKey: credentials.rawApiKey,
        webhookSecret: credentials.rawWebhookSecret,
      };
    });
  }

  async listPartners(query?: PaginationQueryDto) {
    const { skip, limit } = resolveListWindow(query);
    const partners = await this.partnerModel
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    if (partners.length === 0) return [];

    // Cihaz sayıları ve lokasyon etiketleri partner başına sorgu yerine toplu çözülür (N+1 yok)
    const [counts, labels] = await Promise.all([
      this.deviceModel.aggregate<{ _id: Types.ObjectId; count: number }>([
        {
          $match: {
            assignedToPartnerId: { $in: partners.map((p) => p._id) },
            // aggregate soft-delete plugin'ini atlar — silinmişleri elle dışla
            deletedAt: null,
          },
        },
        { $group: { _id: '$assignedToPartnerId', count: { $sum: 1 } } },
      ]),
      this.citiesService.resolveLocationLabels(
        partners.map((p) => ({
          cityId: p.cityId?.toString(),
          districtId: p.districtId?.toString(),
        })),
      ),
    ]);
    const countByPartner = new Map(counts.map((row) => [row._id.toString(), row.count]));

    return partners.map((p, index) => ({
      ...this.toAdminView(p),
      locationLabel: labels[index],
      deviceCount: countByPartner.get(p._id.toString()) ?? 0,
    }));
  }

  async getPartner(id: string) {
    const partner = await this.partnerModel.findById(id);
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    const devices = await withAdminDeviceListPopulates(
      this.deviceModel
        .find({ assignedToPartnerId: partner._id })
        .sort({ createdAt: -1 })
        .limit(resolveListWindow().limit),
    );
    const locationLabel = await this.citiesService.resolveLocationLabel(
      partner.cityId?.toString(),
      partner.districtId?.toString(),
    );
    return {
      partner: { ...this.toAdminView(partner), locationLabel },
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
    return this.toAdminView(partner);
  }

  async updatePartner(id: string, dto: UpdatePartnerDto) {
    const update: Record<string, unknown> = {};
    if (dto.status !== undefined) update.status = dto.status;
    if (dto.webhookUrl !== undefined) update.webhookUrl = dto.webhookUrl;
    if (dto.deviceDefaults !== undefined) {
      update.deviceDefaults = this.sanitizeDeviceDefaults(dto.deviceDefaults);
    }

    return runInTransaction(this.connection, async (session) => {
      const partner = await this.partnerModel.findByIdAndUpdate(id, update, {
        returnDocument: 'after',
        session,
      });
      if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);

      // Aktif olmayan partnerin açık oturumları aynı transaction'da kapatılır.
      // (Access token'lar JwtStrategy'deki partner durum kontrolüyle anında geçersizleşir.)
      if (dto.status !== undefined && dto.status !== PartnerStatus.Active) {
        await this.refreshTokenService.revokeAllForPartner(String(partner._id), session);
      }
      return this.toAdminView(partner);
    });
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

      return updatedPartner ? this.toAdminView(updatedPartner) : updatedPartner;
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

  /**
   * Admin yanıtları için tek maskeleme noktası — API key hash'i ve şifreli webhook
   * secret'ı hiçbir yanıtta ham haliyle dönmez (yalnızca maskeli gösterim).
   */
  private toAdminView(partner: PartnerDocument) {
    return {
      ...partner.toObject(),
      apiKey: this.partnerCredentials.maskApiKey(partner.apiKeyHint),
      webhookSecret: this.partnerCredentials.maskWebhookSecret(partner.webhookSecretHint),
    };
  }

  /** deviceDefaults serbest nesne olarak gelir — yalnızca bilinen alanlar ve tipler saklanır. */
  private sanitizeDeviceDefaults(input: Record<string, unknown>): PartnerDeviceDefaults {
    const oneOf = <T extends string>(value: unknown, allowed: readonly string[]): T | undefined =>
      typeof value === 'string' && allowed.includes(value) ? (value as T) : undefined;
    const finite = (value: unknown): number | undefined =>
      typeof value === 'number' && Number.isFinite(value) ? value : undefined;
    const text = (value: unknown, max: number): string | undefined =>
      typeof value === 'string' && value.length <= max ? value : undefined;

    const loraRaw =
      input.lora && typeof input.lora === 'object' && !Array.isArray(input.lora)
        ? (input.lora as Record<string, unknown>)
        : undefined;

    const result: PartnerDeviceDefaults = {
      protocol: oneOf(input.protocol, DEVICE_PROTOCOL_VALUES),
      targetType: oneOf(input.targetType, DEVICE_TARGET_TYPE_VALUES),
      targetEndpoint: text(input.targetEndpoint, 2048),
      updatePolicy: oneOf(input.updatePolicy, UPDATE_POLICY_VALUES),
      firmwareMode: oneOf(input.firmwareMode, FIRMWARE_MODE_VALUES),
      intervalSec: finite(input.intervalSec),
      lora: loraRaw
        ? {
            gateway: text(loraRaw.gateway, 200),
            frequency: finite(loraRaw.frequency),
            spreadingFactor: finite(loraRaw.spreadingFactor),
          }
        : undefined,
    };

    // undefined alanları at — Mongo'ya boş anahtar yazılmasın
    return JSON.parse(JSON.stringify(result)) as PartnerDeviceDefaults;
  }
}
