import { Module } from '@nestjs/common';
import { FirmwareModule } from '../firmware/firmware.module';
import { DevicesModule } from '../devices/devices.module';
import { OtaService } from './ota.service';
import { OtaController } from './ota.controller';

@Module({
  imports: [FirmwareModule, DevicesModule],
  controllers: [OtaController],
  providers: [OtaService],
})
export class OtaModule {}
