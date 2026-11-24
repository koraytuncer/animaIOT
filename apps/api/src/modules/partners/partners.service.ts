import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  type MessageEvent,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { from, switchMap, type Observable } from 'rxjs';
import { AccountType, PartnerStatus, UpdatePolicy } from '@repo/types';
import { Partner, PartnerDocument } from './partner.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { PartnerLoginDto, UpdatePartnerSettingsDto } from './partners.dto';
import { MESSAGES } from '../../common/messages';
import { RefreshTokenService } from '../auth/refresh-token.service';
import { verifyPassword } from '../auth/password.util';
import { resolveListWindow } from '../../common/dto/pagination-query.dto';
import { CitiesService } from '../cities/cities.service';
import { TelemetryService } from '../telemetry/telemetry.service';
import { DeviceRuntimeConfigService } from '../devices/services/device-runtime-config.service';
import { maskApiKey } from '../../common/utils/api-key.util';
import { maskWebhookSecret } from '../../common/utils/webhook-secret.util';
import {
  withAdminDeviceDetailPopulates,
  withAdminDeviceListPopulates,
} from '../devices/utils/admin-device-list.util';

@Injectable()
export class PartnersService {
  constructor(
    @InjectModel(Partner.name) private partnerModel: Model<PartnerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    private refreshTokenService: RefreshTokenService,
    private citiesService: CitiesService,
    private telemetryService: TelemetryService,
    private runtimeConfig: DeviceRuntimeConfigService,
  ) {}

  /** Partner girişi: company kullanıcı + partner.status===active kontrolü. */
  async login(dto: PartnerLoginDto) {
    const email = dto.email.toLowerCase();
    const found = await this.userModel.findOne({ email });
    const user =
      found && found.accountType === AccountType.Company && found.partnerId ? found : null;

    // Kullanıcı yoksa da sabit maliyetli karşılaştırma yapılır (zamanlama sızıntısı engeli)
    const valid = await verifyPassword(dto.password, user?.passwordHash);
    if (!user || !valid || user.isActive === false) {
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
    await this.userModel.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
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
    return withAdminDeviceListPopulates(
      this.deviceModel
        .find({ assignedToPartnerId: new Types.ObjectId(partnerId) })
        .sort({ createdAt: -1 })
        .limit(resolveListWindow().limit),
    );
  }

  /** Cihaz detayı + gerçek telemetri (partner sahipliği doğrulanır, hayvan atamasından bağımsız). */
  async getDeviceDetail(partnerId: string, deviceId: string) {
    const device = await this.findPartnerDevice(partnerId, deviceId, true);

    const [latest, history, effective, effectiveOta] = await Promise.all([
      this.telemetryService.getLatestByDevice(device._id),
      this.telemetryService.getHistoryByDevice(device._id),
      this.runtimeConfig.getEffectiveConfig(device),
      this.runtimeConfig.getEffectiveOtaPolicy(device),
    ]);

    return {
      device: this.toPartnerDeviceView(device, effective, effectiveOta),
      telemetry: latest ? this.toDeviceTelemetry(latest) : null,
      history: history.map((point) => this.toDeviceTelemetryPoint(point)).reverse(),
    };
  }

  /** Canlı telemetri SSE — cihaz ingest sonrası anında güncellenir. */
  streamDeviceTelemetry(partnerId: string, deviceId: string): Observable<MessageEvent> {
    return from(this.findPartnerDevice(partnerId, deviceId)).pipe(
      switchMap((device) =>
        this.telemetryService.streamByDevice(device._id, (doc) =>
          this.toDeviceTelemetry(doc),
        ),
      ),
    );
  }

  private async findPartnerDevice(
    partnerId: string,
    deviceId: string,
    populate = false,
  ) {
    const query = this.deviceModel.findOne({
      _id: deviceId,
      assignedToPartnerId: new Types.ObjectId(partnerId),
    });
    const device = await (populate
      ? withAdminDeviceDetailPopulates(query)
      : query);
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return device;
  }

  private toPartnerDeviceView(
    device: DeviceDocument,
    effective: Awaited<ReturnType<DeviceRuntimeConfigService['getEffectiveConfig']>>,
    effectiveOta: Awaited<ReturnType<DeviceRuntimeConfigService['getEffectiveOtaPolicy']>>,
  ) {
    const profile =
      device.configProfileId && typeof device.configProfileId === 'object'
        ? (device.configProfileId as { profileName?: string })
        : null;

    return {
      _id: device._id,
      deviceCode: device.deviceCode,
      status: device.status,
      lastSeenAt: device.lastSeenAt,
      firmwareVersion: device.currentFirmwareVersion,
      hardwareType: device.hardwareType,
      protocol: effective.protocol,
      targetType: effective.targetType,
      targetEndpoint: effective.targetEndpoint,
      intervalSec: effective.intervalSec,
      updatePolicy: effectiveOta.updatePolicy,
      updateChannel: effectiveOta.updateChannel,
      otaEnabled: effectiveOta.updatePolicy === UpdatePolicy.Ota,
      configProfileName: profile?.profileName ?? null,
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
