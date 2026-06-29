import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { User, UserDocument } from '../../auth/user.schema';
import { CreateAdminUserDto, UpdateAdminUserDto } from '../dto/users.dto';
import { MESSAGES } from '../../../common/messages';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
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
    const user = await this.userModel.findOneAndDelete({
      _id: id,
      accountType: AccountType.Admin,
    });

    if (!user) {
      throw new NotFoundException(MESSAGES.admin.users.error.notFound);
    }
  }
}
