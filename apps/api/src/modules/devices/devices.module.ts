import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Device, DeviceSchema } from './device.schema';
import { DevicesService } from './devices.service';
import { DevicesController } from './devices.controller';
import { AdminDevicesController } from './controllers/admin-devices.controller';
import { AdminDevicesService } from './services/admin-devices.service';
import { DeviceConfigService } from './services/device-config.service';
import { DeviceAuthService } from './services/device-auth.service';
import { DeviceRuntimeConfigService } from './services/device-runtime-config.service';
import { DeviceStatusMonitorService } from './services/device-status-monitor.service';
import { FarmsModule } from '../farms/farms.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { ConfigProfilesModule } from '../config-profiles/config-profiles.module';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { Animal, AnimalSchema } from '../animals/animal.schema';
import { AuthModule } from '../auth/auth.module';
import { WebhooksModule } from '../webhooks/webhooks.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Device.name, schema: DeviceSchema },
      { name: Assignment.name, schema: AssignmentSchema },
      { name: Animal.name, schema: AnimalSchema },
    ]),
    FarmsModule,
    ConfigProfilesModule,
    AuthModule,
    WebhooksModule,
    AuditLogsModule,
  ],
  controllers: [DevicesController, AdminDevicesController],
  providers: [
    DevicesService,
    AdminDevicesService,
    DeviceConfigService,
    DeviceAuthService,
    DeviceRuntimeConfigService,
    DeviceStatusMonitorService,
  ],
  exports: [
    DevicesService,
    DeviceConfigService,
    DeviceAuthService,
    DeviceRuntimeConfigService,
    MongooseModule,
  ],
})
export class DevicesModule {}
