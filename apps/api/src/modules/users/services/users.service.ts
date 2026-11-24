import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ClientSession, Connection, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType, AdminRole } from '@repo/types';
import { User, UserDocument } from '../../auth/user.schema';
import { CreateAdminUserDto, UpdateAdminUserDto } from '../dto/users.dto';
import { MESSAGES } from '../../../common/messages';
import { RefreshTokenService } from '../../auth/refresh-token.service';
import { BCRYPT_ROUNDS } from '../../auth/password.util';
import { runInTransaction } from '../../../common/database/transaction.helper';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';
import { resolveListWindow } from '../../../common/dto/pagination-query.dto';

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
      .sort({ createdAt: -1 })
      .limit(resolveListWindow().limit);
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
    const email = dto.email.toLowerCase();
    const existing = await this.userModel.findOne({ email });
    if (existing) {
      throw new ConflictException(MESSAGES.auth.error.emailInUse);
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const user = await this.userModel.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email,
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
    return runInTransaction(this.connection, async (session) => {
      const existing = await this.userModel
        .findOne({ _id: id, accountType: AccountType.Admin })
        .session(session);
      if (!existing) {
        throw new NotFoundException(MESSAGES.admin.users.error.notFound);
      }

      // Son süper adminin rolü düşürülemez — sistem yönetilemez hale gelir
      const isDemotion =
        existing.role === AdminRole.SuperAdmin &&
        dto.role !== undefined &&
        dto.role !== AdminRole.SuperAdmin;
      if (isDemotion) {
        await this.assertNotLastSuperAdmin(id, session);
      }

      const user = await this.userModel
        .findOneAndUpdate({ _id: id, accountType: AccountType.Admin }, dto, {
          returnDocument: 'after',
          session,
        })
        .select('-passwordHash');
      if (!user) {
        throw new NotFoundException(MESSAGES.admin.users.error.notFound);
      }
      return user;
    });
  }

  async removeAdminUser(id: string, actorUserId?: string) {
    if (actorUserId && actorUserId === id) {
      throw new BadRequestException(MESSAGES.admin.users.error.cannotDeleteSelf);
    }

    await runInTransaction(this.connection, async (session) => {
      const existing = await this.userModel
        .findOne({ _id: id, accountType: AccountType.Admin })
        .session(session);
      if (!existing) {
        throw new NotFoundException(MESSAGES.admin.users.error.notFound);
      }
      if (existing.role === AdminRole.SuperAdmin) {
        await this.assertNotLastSuperAdmin(id, session);
      }

      // Soft delete — kayit korunur, sorgulardan otomatik dislanir
      await this.userModel.updateOne(
        { _id: id, accountType: AccountType.Admin },
        softDeletePatch(actorUserId),
        { session },
      );

      await this.refreshTokenService.revokeAllForUser(id, session);
    });
  }

  /** Hedef kullanıcı dışında en az bir aktif süper admin kalmalı. */
  private async assertNotLastSuperAdmin(excludeId: string, session: ClientSession) {
    const others = await this.userModel
      .countDocuments({
        _id: { $ne: excludeId },
        accountType: AccountType.Admin,
        role: AdminRole.SuperAdmin,
        isActive: { $ne: false },
      })
      .session(session);
    if (others === 0) {
      throw new BadRequestException(MESSAGES.admin.users.error.lastSuperAdmin);
    }
  }
}
