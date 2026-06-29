import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Device, DeviceSchema } from '../devices/device.schema';
import { FirmwareModule } from '../firmware/firmware.module';
import { ConfigProfilesModule } from '../config-profiles/config-profiles.module';
import { OtaService } from './ota.service';
import { OtaController } from './ota.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Device.name, schema: DeviceSchema }]),
    FirmwareModule,
    ConfigProfilesModule,
  ],
  controllers: [OtaController],
  providers: [OtaService],
})
export class OtaModule {}
