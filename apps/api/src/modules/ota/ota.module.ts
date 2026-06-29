import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Device, DeviceSchema } from '../devices/device.schema';
import {
  FirmwareVersion,
  FirmwareVersionSchema,
} from '../admin/schemas/firmware-version.schema';
import {
  FirmwareUpdateRecord,
  FirmwareUpdateRecordSchema,
} from '../admin/schemas/firmware-update-record.schema';
import { FirmwareStorageService } from '../admin/firmware-storage.service';
import { OtaService } from './ota.service';
import { OtaController } from './ota.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Device.name, schema: DeviceSchema },
      { name: FirmwareVersion.name, schema: FirmwareVersionSchema },
      { name: FirmwareUpdateRecord.name, schema: FirmwareUpdateRecordSchema },
    ]),
  ],
  controllers: [OtaController],
  providers: [OtaService, FirmwareStorageService],
})
export class OtaModule {}
