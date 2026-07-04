import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { CitiesModule } from '../cities/cities.module';
import { TelemetryModule } from '../telemetry/telemetry.module';
import { AlarmsModule } from '../alarms/alarms.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { Firma, FirmaSchema } from './firma.schema';
import { User, UserSchema } from '../auth/user.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { FirmsService } from './firms.service';
import { AdminFirmsService } from './services/admin-firms.service';
import { FirmsController } from './firms.controller';
import { AdminFirmsController } from './controllers/admin-firms.controller';
import { FirmaIntegrationController } from './controllers/firma-integration.controller';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firma.name, schema: FirmaSchema },
      { name: User.name, schema: UserSchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    AuthModule,
    CitiesModule,
    TelemetryModule,
    AlarmsModule,
    AuditLogsModule,
  ],
  controllers: [FirmsController, AdminFirmsController, FirmaIntegrationController],
  providers: [FirmsService, AdminFirmsService, ApiKeyGuard],
  exports: [FirmsService, AdminFirmsService],
})
export class FirmsModule {}
