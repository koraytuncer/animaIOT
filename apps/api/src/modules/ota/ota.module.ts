import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Firmware, FirmwareSchema } from './firmware.schema';
import { OtaService } from './ota.service';
import { OtaController } from './ota.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firmware.name, schema: FirmwareSchema },
    ]),
  ],
  controllers: [OtaController],
  providers: [OtaService],
})
export class OtaModule {}
