import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType, PartnerStatus } from '@repo/types';
import { Partner, PartnerDocument } from './partner.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { PartnerLoginDto, UpdatePartnerSettingsDto } from './partners.dto';
import { MESSAGES } from '../../common/messages';
import { RefreshTokenService } from '../auth/refresh-token.service';
import { CitiesService } from '../cities/cities.service';
import { TelemetryService } from '../telemetry/telemetry.service';
import { maskApiKey } from '../../common/utils/api-key.util';
import { maskWebhookSecret } from '../../common/utils/webhook-secret.util';

@Injectable()
export class PartnersService {
  constructor(
    @InjectModel(Partner.name) private partnerModel: Model<PartnerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    private refreshTokenService: RefreshTokenService,
    private citiesService: CitiesService,
    private telemetryService: TelemetryService,
  ) {}

  /** Partner girişi: company kullanıcı + partner.status===active kontrolü. */
  async login(dto: PartnerLoginDto) {
    const email = dto.email.toLowerCase();
    const user = await this.userModel.findOne({ email });
    if (!user || user.accountType !== AccountType.Company || !user.partnerId) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);
    }

    const partner = await this.partnerModel.findById(user.partnerId);
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    if (partner.status === PartnerStatus.Pending) {
      throw new ForbiddenException(MESSAGES.partners.error.pendingApproval);
    }
    if (partner.status === PartnerStatus.Suspended) {
      throw new ForbiddenException(MESSAGES.partners.error.suspended);
    }

    const tokens = await this.refreshTokenService.issueTokenPair(user);
    return { ...tokens, partner: this.toProfile(partner) };
  }

  async getMe(partnerId: string) {
    const partner = await this.partnerModel.findById(partnerId);
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    return this.toProfile(partner);
  }

  async updateSettings(partnerId: string, dto: UpdatePartnerSettingsDto) {
    // cityId geldiğinde lokasyonu doğrula ve countryCode'u şehir üzerinden çöz
    const update: Record<string, unknown> = { ...dto };
    if (dto.cityId !== undefined) {
      await this.assertLocation({ cityId: dto.cityId, districtId: dto.districtId });
      update.cityId = dto.cityId;
      update.countryCode = await this.resolveCountryCode(dto.cityId);
      update.districtId = dto.districtId ?? undefined;
    }

    const partner = await this.partnerModel.findByIdAndUpdate(partnerId, update, {
      returnDocument: 'after',
    });
    if (!partner) throw new NotFoundException(MESSAGES.partners.error.notFound);
    return this.toProfile(partner);
  }

  /** Lokasyon doğrulama — farms ile aynı (CitiesService düz Error fırlatır, BadRequest'e çevrilir). */
  private async assertLocation(input: { cityId: string; districtId?: string }) {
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
    const countryCode = await this.citiesService.getCountryCodeByCityId(cityId);
    if (!countryCode) {
      throw new BadRequestException(MESSAGES.farms.error.invalidCountry);
    }
    return countryCode;
  }

  /** Partnere atanmış cihazlar (read-only liste). */
  async getDevices(partnerId: string) {
    return this.deviceModel
      .find({ assignedToPartnerId: new Types.ObjectId(partnerId) })
      .sort({ createdAt: -1 });
  }

  /** Cihaz detayı + gerçek telemetri (partner sahipliği doğrulanır, hayvan atamasından bağımsız). */
  async getDeviceDetail(partnerId: string, deviceId: string) {
    const device = await this.deviceModel.findOne({
      _id: deviceId,
      assignedToPartnerId: new Types.ObjectId(partnerId),
    });
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);

    const [latest, history] = await Promise.all([
      this.telemetryService.getLatestByDevice(device._id),
      this.telemetryService.getHistoryByDevice(device._id),
    ]);

    return {
      device,
      telemetry: latest ? this.toDeviceTelemetry(latest) : null,
      history: history.map((point) => this.toDeviceTelemetryPoint(point)).reverse(),
    };
  }

  private toDeviceTelemetry(doc: {
    metrics: {
      bodyTemperature: number;
      heartRate: number;
      bloodOxygenLevel: number;
      animalActivity: number;
      ruminationActivity: number;
      batteryLevel: number;
      signalStrength?: number;
    };
    timestamp: Date;
  }) {
    return {
      bodyTemperature: doc.metrics.bodyTemperature,
      heartRate: doc.metrics.heartRate,
      bloodOxygen: doc.metrics.bloodOxygenLevel,
      activity: doc.metrics.animalActivity,
      rumination: doc.metrics.ruminationActivity,
      batteryLevel: doc.metrics.batteryLevel,
      signalStrength: doc.metrics.signalStrength ?? null,
      updatedAt: doc.timestamp.toISOString(),
    };
  }

  private toDeviceTelemetryPoint(doc: Parameters<PartnersService['toDeviceTelemetry']>[0]) {
    return { date: doc.timestamp.toISOString(), ...this.toDeviceTelemetry(doc) };
  }

  /** Partner profili — apiKey/secret partner kendi entegrasyonu için görür. */
  private toProfile(partner: PartnerDocument) {
    return {
      id: partner._id,
      name: partner.name,
      email: partner.email,
      phone: partner.phone,
      taxNumber: partner.taxNumber,
      taxOffice: partner.taxOffice,
      billingAddress: partner.billingAddress,
      contactName: partner.contactName,
      country: partner.country,
      countryCode: partner.countryCode,
      cityId: partner.cityId,
      districtId: partner.districtId,
      city: partner.city,
      website: partner.website,
      logoUrl: partner.logoUrl,
      apiKey: maskApiKey(partner.apiKeyHint),
      webhookUrl: partner.webhookUrl,
      webhookSecret: maskWebhookSecret(partner.webhookSecretHint),
      status: partner.status,
    };
  }
}
