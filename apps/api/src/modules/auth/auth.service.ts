import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType } from '@repo/types';
import { User, UserDocument } from './user.schema';
import { RegisterDto, LoginDto, UpdateProfileDto } from './auth.dto';
import { MESSAGES } from '../../common/messages';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) throw new ConflictException(MESSAGES.auth.error.emailInUse);

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const country = String(dto.country ?? 'TR');
    const language = String(dto.language ?? 'tr');
    const user = await this.userModel.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      phone: dto.phone,
      country,
      language,
      passwordHash,
    });

    return this.signToken(user);
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user)
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid)
      throw new UnauthorizedException(MESSAGES.auth.error.invalidCredentials);

    return this.signToken(user);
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
      firmaId: user.firmaId?.toString(),
      role: user.role,
    };
  }

  private signToken(user: UserDocument) {
    const accountType = user.accountType ?? AccountType.Individual;
    const firmaId = user.firmaId?.toString();
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      accountType,
      firmaId,
      role: user.role,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: this.toProfile(user),
    };
  }
}
