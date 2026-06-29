import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { ConfigProfile, ConfigProfileSchema } from './schemas/config-profile.schema';
import { ConfigProfilesService } from './services/config-profiles.service';
import { AdminConfigProfilesController } from './controllers/admin-config-profiles.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ConfigProfile.name, schema: ConfigProfileSchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminConfigProfilesController],
  providers: [ConfigProfilesService, RolesGuard],
  exports: [ConfigProfilesService, MongooseModule],
})
export class ConfigProfilesModule {}
