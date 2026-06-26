import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { AccountType, FirmaStatus } from '@repo/types';
import { Firma, FirmaDocument } from './firma.schema';
import { User, UserDocument } from '../auth/user.schema';
import { Device, DeviceDocument } from '../devices/device.schema';
import { RegisterFirmaDto, FirmaLoginDto, UpdateFirmaSettingsDto } from './firms.dto';
import { MESSAGES } from '../../common/messages';
import {
  generateTelemetry,
  generateTelemetryHistory,
} from '../../common/mock-telemetry';

@Injectable()
export class FirmsService {
  constructor(
    @InjectModel(Firma.name) private firmaModel: Model<FirmaDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    private jwtService: JwtService,
  ) {}

  /** Firma kaydı: Firma(pending) + bağlı company User. Token DÖNMEZ. */
  async register(dto: RegisterFirmaDto) {
    const email = dto.email.toLowerCase();
    const existingFirma = await this.firmaModel.findOne({ email });
    const existingUser = await this.userModel.findOne({ email });
    if (existingFirma || existingUser) {
      throw new ConflictException(MESSAGES.auth.error.emailInUse);
    }

    const firma = await this.firmaModel.create({
      name: dto.name,
      email,
      phone: dto.phone,
      apiKey: this.generateApiKey(),
      webhookSecret: this.generateSecret(),
      status: FirmaStatus.Pending,
    });

    const passwordHash = await bcrypt.hash(dto.password, 10);
    // Login kimliği — company tipi kullanıcı. Ad/soyad firma adından türetilir.
    await this.userModel.create({
      firstName: dto.name,
      lastName: '',
      email,
      phone: dto.phone,
      passwordHash,
      accountType: AccountType.Company,
      firmaId: firma._id,
    });

    return { status: FirmaStatus.Pending };
  }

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

    const payload = {
      sub: user._id.toString(),
      email: user.email,
      accountType: AccountType.Company,
      firmaId: firma._id.toString(),
    };
    return {
      access_token: this.jwtService.sign(payload),
      firma: this.toProfile(firma),
    };
  }

  async getMe(firmaId: string) {
    const firma = await this.firmaModel.findById(firmaId);
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return this.toProfile(firma);
  }

  async updateSettings(firmaId: string, dto: UpdateFirmaSettingsDto) {
    const firma = await this.firmaModel.findByIdAndUpdate(firmaId, dto, {
      returnDocument: 'after',
    });
    if (!firma) throw new NotFoundException(MESSAGES.firms.error.notFound);
    return this.toProfile(firma);
  }

  /** Firmaya atanmış cihazlar (read-only liste). */
  async getDevices(firmaId: string) {
    return this.deviceModel
      .find({ assignedToFirmId: new Types.ObjectId(firmaId) })
      .sort({ createdAt: -1 });
  }

  /** Cihaz detayı + simüle telemetri (firma sahipliği doğrulanır). */
  async getDeviceDetail(firmaId: string, deviceId: string) {
    const device = await this.deviceModel.findOne({
      _id: new Types.ObjectId(deviceId),
      assignedToFirmId: new Types.ObjectId(firmaId),
    });
    if (!device) throw new NotFoundException(MESSAGES.devices.error.notFound);
    return {
      device,
      telemetry: generateTelemetry(),
      history: generateTelemetryHistory(),
    };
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
      city: firma.city,
      website: firma.website,
      logoUrl: firma.logoUrl,
      apiKey: firma.apiKey,
      webhookUrl: firma.webhookUrl,
      webhookSecret: firma.webhookSecret,
      status: firma.status,
    };
  }

  private generateApiKey() {
    return `ak_${randomBytes(24).toString('hex')}`;
  }

  private generateSecret() {
    return `whsec_${randomBytes(24).toString('hex')}`;
  }
}
