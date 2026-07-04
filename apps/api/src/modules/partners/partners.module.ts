import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { CitiesModule } from '../cities/cities.module';
import { TelemetryModule } from '../telemetry/telemetry.module';
import { AlarmsModule } from '../alarms/alarms.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { Partner, PartnerSchema } from './partner.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { PartnersService } from './partners.service';
import { AdminPartnersService } from './services/admin-partners.service';
import { PartnersController } from './partners.controller';
import { AdminPartnersController } from './controllers/admin-partners.controller';
import { PartnerIntegrationController } from './controllers/partner-integration.controller';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Partner.name, schema: PartnerSchema },
      { name: User.name, schema: UserSchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule,
    CitiesModule,
    TelemetryModule,
    AlarmsModule,
    AuditLogsModule,
  ],
  controllers: [PartnersController, AdminPartnersController, PartnerIntegrationController],
  providers: [PartnersService, AdminPartnersService, ApiKeyGuard],
  exports: [PartnersService, AdminPartnersService],
})
export class PartnersModule {}
