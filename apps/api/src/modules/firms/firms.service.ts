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
import { AccountType, FirmaStatus } from '@repo/types';
import { Firma, FirmaDocument } from './firma.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { FirmaLoginDto, UpdateFirmaSettingsDto } from './firms.dto';
import { MESSAGES } from '../../common/messages';
import { RefreshTokenService } from '../auth/refresh-token.service';
import { CitiesService } from '../cities/cities.service';
import { TelemetryService } from '../telemetry/telemetry.service';

@Injectable()
export class FirmsService {
  constructor(
    @InjectModel(Firma.name) private firmaModel: Model<FirmaDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    private refreshTokenService: RefreshTokenService,
    private citiesService: CitiesService,
    private telemetryService: TelemetryService,
  ) {}

  /** Firma girişi: company kullanıcı + firma.status===active kontrolü. */
  async login(dto: FirmaLoginDto) {
    const email = dto.email.toLowerCase();
    const user = await this.userModel.findOne({ email });
    if (!user || user.accountType !== AccountType.Company || !user.firmaId) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);
    }

    const firma = await this.firmaModel.findById(user.firmaId);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    if (firma.status === FirmaStatus.Pending) {
      throw new ForbiddenException(MESSAGES.firms.error.pendingApproval);
    }
    if (firma.status === FirmaStatus.Suspended) {
      throw new ForbiddenException(MESSAGES.firms.error.suspended);
    }

    const tokens = await this.refreshTokenService.issueTokenPair(user);
    return { ...tokens, firma: this.toProfile(firma) };
  }

  async getMe(firmaId: string) {
    const firma = await this.firmaModel.findById(firmaId);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return this.toProfile(firma);
  }

  async updateSettings(firmaId: string, dto: UpdateFirmaSettingsDto) {
    // cityId geldiğinde lokasyonu doğrula ve countryCode'u şehir üzerinden çöz
    const update: Record<string, unknown> = { ...dto };
    if (dto.cityId !== undefined) {
      await this.assertLocation({ cityId: dto.cityId, districtId: dto.districtId });
      update.cityId = new Types.ObjectId(dto.cityId);
      update.countryCode = await this.resolveCountryCode(dto.cityId);
      update.districtId = dto.districtId
        ? new Types.ObjectId(dto.districtId)
        : undefined;
    }

    const firma = await this.firmaModel.findByIdAndUpdate(firmaId, update, {
      returnDocument: 'after',
    });
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return this.toProfile(firma);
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

  /** Firmaya atanmış cihazlar (read-only liste). */
  async getDevices(firmaId: string) {
    return this.deviceModel
      .find({ assignedToFirmId: new Types.ObjectId(firmaId) })
      .sort({ createdAt: -1 });
  }

  /** Cihaz detayı + gerçek telemetri (firma sahipliği doğrulanır, hayvan atamasından bağımsız). */
  async getDeviceDetail(firmaId: string, deviceId: string) {
    const device = await this.deviceModel.findOne({
      _id: new Types.ObjectId(deviceId),
      assignedToFirmId: new Types.ObjectId(firmaId),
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

  private toDeviceTelemetryPoint(doc: Parameters<FirmsService['toDeviceTelemetry']>[0]) {
    return { date: doc.timestamp.toISOString(), ...this.toDeviceTelemetry(doc) };
  }

  /** Firma profili — apiKey/secret firma kendi entegrasyonu için görür. */
  private toProfile(firma: FirmaDocument) {
    return {
      id: firma._id,
      name: firma.name,
      email: firma.email,
      phone: firma.phone,
      taxNumber: firma.taxNumber,
      taxOffice: firma.taxOffice,
      billingAddress: firma.billingAddress,
      contactName: firma.contactName,
      country: firma.country,
      countryCode: firma.countryCode,
      cityId: firma.cityId,
      districtId: firma.districtId,
      city: firma.city,
      website: firma.website,
      logoUrl: firma.logoUrl,
      apiKey: firma.apiKey,
      webhookUrl: firma.webhookUrl,
      webhookSecret: firma.webhookSecret,
      status: firma.status,
    };
  }
}
