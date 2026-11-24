import {
  Injectable,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { User, UserDocument } from './user.schema';
import { RegisterDto, LoginDto, UpdateProfileDto, ChangePasswordDto } from './auth.dto';
import { MESSAGES } from '../../common/messages';
import { RefreshTokenService } from './refresh-token.service';
import { runInTransaction } from '../../common/database/transaction.helper';
import { BCRYPT_ROUNDS, verifyPassword } from './password.util';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectConnection() private connection: Connection,
    private refreshTokenService: RefreshTokenService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const existing = await this.userModel.findOne({ email });
    if (existing) throw new ConflictException(MESSAGES.auth.error.emailInUse);

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const country = String(dto.country ?? 'TR');
    const language = String(dto.language ?? 'tr');
    const accountType = (dto.accountType ?? AccountType.Individual) as AccountType;
    const user = await this.userModel.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email,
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
    const user = await this.userModel.findOne({ email: dto.email.toLowerCase() });

    // Kullanıcı yoksa da sabit maliyetli karşılaştırma yapılır (zamanlama sızıntısı engeli)
    const valid = await verifyPassword(dto.password, user?.passwordHash);
    if (!user || !valid || user.isActive === false)
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);

    // Partner (company) hesapları kendi /partners/login uç noktasını kullanmalı —
    // aksi halde bireysel uygulamada çiftliksiz kullanıcı olarak onboarding'e düşerler.
    if (user.accountType === AccountType.Company) {
      throw new UnauthorizedException(MESSAGES.auth.error.usePartnerLogin);
    }

    const tokens = await this.refreshTokenService.issueTokenPair(user);
    await this.userModel.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
    return { ...tokens, user: this.toProfile(user) };
  }

  async refresh(rawRefreshToken: string) {
    return this.refreshTokenService.rotate(rawRefreshToken);
  }

  /** Sunulan refresh token iptal edilir — token'a sahip olmak iptal için yeterli yetkidir. */
  async logout(rawRefreshToken: string) {
    await this.refreshTokenService.revoke(rawRefreshToken);
  }

  /**
   * Parola değişimi: mevcut parola doğrulanır, tüm oturumlar (refresh token'lar)
   * kapatılır, eski access token'lar `passwordChangedAt` ile geçersizleşir ve
   * çağıran istemci için yeni bir token çifti döner.
   */
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.userModel.findById(userId);
    const valid = await verifyPassword(dto.currentPassword, user?.passwordHash);
    if (!user || !valid) {
      throw new BadRequestException(MESSAGES.auth.error.invalidCurrentPassword);
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);

    return runInTransaction(this.connection, async (session) => {
      // Saniyeye yuvarlanır: JWT `iat` saniye cinsindendir; birazdan üretilecek
      // token'ın iat'i bu değerden küçük kalmamalı.
      const passwordChangedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
      await this.userModel.updateOne(
        { _id: user._id },
        { passwordHash, passwordChangedAt },
        { session },
      );
      await this.refreshTokenService.revokeAllForUser(String(user._id), session);
      return this.refreshTokenService.issueTokenPair(user, session);
    });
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
