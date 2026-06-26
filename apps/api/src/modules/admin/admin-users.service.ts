import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { User, UserDocument } from '../auth/user.schema';
import { CreateAdminUserDto, UpdateAdminUserDto } from './admin-new.dto';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class AdminUsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /** Admin kullanicilari listele (sifre hash'i haric). */
  async listAdminUsers() {
    return this.userModel
      .find({ accountType: AccountType.Admin })
      .select('-passwordHash')
      .sort({ createdAt: -1 });
  }

  /** Tekil admin kullanici detayini getir. */
  async getAdminUser(id: string) {
    const user = await this.userModel
      .findOne({ _id: id, accountType: AccountType.Admin })
      .select('-passwordHash');

    if (!user) {
      throw new NotFoundException('Admin kullanici bulunamadi');
    }

    return user;
  }

  /** Yeni admin kullanicisi olustur. */
  async createAdminUser(dto: CreateAdminUserDto) {
    // E-posta benzersizlik kontrolu
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) {
      throw new ConflictException(MESSAGES.auth.error.emailInUse);
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.userModel.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
      passwordHash,
      accountType: AccountType.Admin,
      role: dto.role,
      isActive: true,
    });

    // Sifre hash'ini donuste cikar
    const result = user.toObject();
    delete (result as unknown as Record<string, unknown>).passwordHash;
    return result;
  }

  /** Admin kullanici bilgilerini guncelle (sifre haric). */
  async updateAdminUser(id: string, dto: UpdateAdminUserDto) {
    const user = await this.userModel.findOneAndUpdate(
      { _id: id, accountType: AccountType.Admin },
      dto,
      { returnDocument: 'after' },
    ).select('-passwordHash');

    if (!user) {
      throw new NotFoundException('Admin kullanici bulunamadi');
    }

    return user;
  }

  /** Admin kullanicisini sil. */
  async removeAdminUser(id: string) {
    const user = await this.userModel.findOneAndDelete({
      _id: id,
      accountType: AccountType.Admin,
    });

    if (!user) {
      throw new NotFoundException('Admin kullanici bulunamadi');
    }
  }
}
