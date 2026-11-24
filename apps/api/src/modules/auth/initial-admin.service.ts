import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AccountType, AdminRole } from '@repo/types';
import { User, UserDocument } from './user.schema';
import { BCRYPT_ROUNDS } from './password.util';
import { PASSWORD_MIN_LENGTH } from './auth.dto';

/**
 * İlk süper admin hesabını ortam değişkenlerinden kurar (INITIAL_ADMIN_EMAIL /
 * INITIAL_ADMIN_PASSWORD). Yalnızca sistemde hiç süper admin yokken çalışır; mevcut
 * hesaplara dokunmaz. Production'da demo seed'leri çalışmadığı için ilk giriş bu yolla açılır.
 * Hesap oluşturulduktan sonra değişkenler ortamdan kaldırılmalı ve parola değiştirilmelidir.
 */
@Injectable()
export class InitialAdminService implements OnApplicationBootstrap {
  private readonly logger = new Logger(InitialAdminService.name);

  constructor(
    private readonly config: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const email = this.config.get<string>('INITIAL_ADMIN_EMAIL')?.trim().toLowerCase();
    const password = this.config.get<string>('INITIAL_ADMIN_PASSWORD');
    if (!email || !password) return;

    try {
      const hasSuperAdmin = await this.userModel.exists({
        accountType: AccountType.Admin,
        role: AdminRole.SuperAdmin,
      });
      if (hasSuperAdmin) return;

      if (password.length < PASSWORD_MIN_LENGTH) {
        this.logger.error(
          `INITIAL_ADMIN_PASSWORD en az ${PASSWORD_MIN_LENGTH} karakter olmali — ilk admin olusturulmadi`,
        );
        return;
      }
      if (await this.userModel.exists({ email })) {
        this.logger.error(
          'INITIAL_ADMIN_EMAIL baska bir hesapta kullaniliyor — ilk admin olusturulmadi',
        );
        return;
      }

      await this.userModel.create({
        firstName: 'System',
        lastName: 'Admin',
        email,
        passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
        accountType: AccountType.Admin,
        role: AdminRole.SuperAdmin,
        isActive: true,
      });
      this.logger.warn(
        `Ilk super admin olusturuldu (${email}). INITIAL_ADMIN_* degiskenlerini kaldirin ve parolayi degistirin.`,
      );
    } catch (err) {
      this.logger.error('Ilk admin olusturulamadi', err instanceof Error ? err.stack : String(err));
    }
  }
}
