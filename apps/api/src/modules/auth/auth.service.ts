import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { User, UserDocument } from './user.schema';
import { RegisterDto, LoginDto, UpdateProfileDto } from './auth.dto';
import { MESSAGES } from '../../common/messages';
import { RefreshTokenService } from './refresh-token.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private refreshTokenService: RefreshTokenService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) throw new ConflictException(MESSAGES.auth.error.emailInUse);

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const country = String(dto.country ?? 'TR');
    const language = String(dto.language ?? 'tr');
    const accountType = (dto.accountType ?? AccountType.Individual) as AccountType;
    const user = await this.userModel.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
      country,
      language,
      passwordHash,
      accountType,
    });

    const tokens = await this.refreshTokenService.issueTokenPair(user);
    return { ...tokens, user: this.toProfile(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user)
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid)
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);

    // Partner (company) hesapları kendi /partners/login uç noktasını kullanmalı —
    // aksi halde bireysel uygulamada çiftliksiz kullanıcı olarak onboarding'e düşerler.
    if (user.accountType === AccountType.Company) {
      throw new UnauthorizedException(MESSAGES.auth.error.usePartnerLogin);
    }

    const tokens = await this.refreshTokenService.issueTokenPair(user);
    return { ...tokens, user: this.toProfile(user) };
  }

  async refresh(rawRefreshToken: string) {
    return this.refreshTokenService.rotate(rawRefreshToken);
  }

  async logout(rawRefreshToken: string) {
    await this.refreshTokenService.revoke(rawRefreshToken);
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);
    return this.toProfile(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.userModel.findByIdAndUpdate(userId, dto, { returnDocument: 'after' });
    if (!user) throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);
    return this.toProfile(user);
  }

  private toProfile(user: UserDocument) {
    const accountType = user.accountType ?? AccountType.Individual;
    return {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      country: user.country,
      language: user.language,
      accountType,
      partnerId: user.partnerId?.toString(),
      role: user.role,
      // Kurumsal kullanıcı alanları
      companyName: user.companyName,
      taxNumber: user.taxNumber,
      taxOffice: user.taxOffice,
      companyCountryCode: user.companyCountryCode,
      companyCityId: user.companyCityId?.toString(),
      companyDistrictId: user.companyDistrictId?.toString(),
    };
  }
}
