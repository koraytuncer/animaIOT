import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { SystemSettings, SystemSettingsSchema } from './schemas/system-settings.schema';
import { SmtpSettings, SmtpSettingsSchema } from './schemas/smtp-settings.schema';
import { SystemSettingsService } from './services/system-settings.service';
import { AdminSettingsController } from './controllers/admin-settings.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SystemSettings.name, schema: SystemSettingsSchema },
      { name: SmtpSettings.name, schema: SmtpSettingsSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminSettingsController],
  providers: [SystemSettingsService, RolesGuard],
  exports: [SystemSettingsService, MongooseModule],
})
export class SystemSettingsModule {}
