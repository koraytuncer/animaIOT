import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Farm, FarmSchema } from './farm.schema';
import { Animal, AnimalSchema } from '../animals/animal.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { FarmsService } from './farms.service';
import { FarmsController } from './farms.controller';
import { CitiesModule } from '../cities/cities.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Farm.name, schema: FarmSchema },
      // Yalnizca sema: ciftlik silinirken bagli hayvan/cihaz var mi kontrol edilir
      { name: Animal.name, schema: AnimalSchema },
      { name: Device.name, schema: DeviceSchema },
    ]),
    CitiesModule,
  ],
  controllers: [FarmsController],
  providers: [FarmsService],
  exports: [FarmsService],
})
export class FarmsModule {}
