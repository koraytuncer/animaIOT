import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DevicesModule } from '../devices/devices.module';
import { FirmwareVersion, FirmwareVersionSchema } from './schemas/firmware-version.schema';
import { FirmwareRollout, FirmwareRolloutSchema } from './schemas/firmware-rollout.schema';
import {
  FirmwareUpdateRecord,
  FirmwareUpdateRecordSchema,
} from './schemas/firmware-update-record.schema';
import { FirmwareService } from './services/firmware.service';
import { RolloutService } from './services/rollout.service';
import { FirmwareStorageService } from './services/firmware-storage.service';
import { RolloutSchedulerService } from './services/rollout-scheduler.service';
import { DeployFirmwareUseCase } from './use-cases/deploy-firmware.use-case';
import { AdminFirmwareController } from './controllers/admin-firmware.controller';
import { AuthModule } from '../auth/auth.module';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    DevicesModule,
    AuthModule,
    AuditLogsModule,
    MongooseModule.forFeature([
      { name: FirmwareVersion.name, schema: FirmwareVersionSchema },
      { name: FirmwareRollout.name, schema: FirmwareRolloutSchema },
      { name: FirmwareUpdateRecord.name, schema: FirmwareUpdateRecordSchema },
    ]),
  ],
  controllers: [AdminFirmwareController],
  providers: [
    FirmwareService,
    RolloutService,
    RolloutSchedulerService,
    FirmwareStorageService,
    DeployFirmwareUseCase,
  ],
  exports: [FirmwareService, RolloutService, FirmwareStorageService, DeployFirmwareUseCase, MongooseModule],
})
export class FirmwareModule {}
