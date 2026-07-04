import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { User, UserDocument } from '../../auth/user.schema';
import { CreateAdminUserDto, UpdateAdminUserDto } from '../dto/users.dto';
import { MESSAGES } from '../../../common/messages';
import { RefreshTokenService } from '../../auth/refresh-token.service';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectConnection() private connection: Connection,
    private refreshTokenService: RefreshTokenService,
  ) {}

  async listAdminUsers() {
    return this.userModel
      .find({ accountType: AccountType.Admin })
      .select('-passwordHash')
      .sort({ createdAt: -1 });
  }

  async getAdminUser(id: string) {
    const user = await this.userModel
      .findOne({ _id: id, accountType: AccountType.Admin })
      .select('-passwordHash');

    if (!user) {
      throw new NotFoundException(MESSAGES.admin.users.error.notFound);
    }

    return user;
  }

  async createAdminUser(dto: CreateAdminUserDto) {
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

    const result = user.toObject();
    delete (result as unknown as Record<string, unknown>).passwordHash;
    return result;
  }

  async updateAdminUser(id: string, dto: UpdateAdminUserDto) {
    const user = await this.userModel
      .findOneAndUpdate(
        { _id: id, accountType: AccountType.Admin },
        dto,
        { returnDocument: 'after' },
      )
      .select('-passwordHash');

    if (!user) {
      throw new NotFoundException(MESSAGES.admin.users.error.notFound);
    }

    return user;
  }

  async removeAdminUser(id: string) {
    await runInTransaction(this.connection, async (session) => {
      // Soft delete — kayit korunur, sorgulardan otomatik dislanir
      const user = await this.userModel.findOneAndUpdate(
        { _id: id, accountType: AccountType.Admin },
        softDeletePatch(),
        { session },
      );

      if (!user) {
        throw new NotFoundException(MESSAGES.admin.users.error.notFound);
      }

      await this.refreshTokenService.revokeAllForUser(id, session);
    });
  }
}
