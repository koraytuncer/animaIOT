import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Animal, AnimalSchema } from './animal.schema';
import { AnimalType, AnimalTypeSchema } from './animal-type.schema';
import { AnimalsService } from './animals.service';
import { AnimalTypesService } from './animal-types.service';
import { AnimalsController } from './animals.controller';
import { FarmsModule } from '../farms/farms.module';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Telemetry, TelemetrySchema } from '../telemetry/telemetry.schema';

@Module({
  imports: [
    // Assignment/Device/Telemetry burada dogrudan kayitli — AssignmentsModule/TelemetryModule
    // AnimalsModule'e bagimli oldugu icin (dongusel olmasin diye) service seviyesinde degil,
    // model seviyesinde bagimlilik kuruluyor (bkz. animals.service.ts getDetail/getHistory).
    MongooseModule.forFeature([
      { name: Animal.name, schema: AnimalSchema },
      { name: AnimalType.name, schema: AnimalTypeSchema },
      { name: Assignment.name, schema: AssignmentSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: Telemetry.name, schema: TelemetrySchema },
    ]),
    FarmsModule,
  ],
  controllers: [AnimalsController],
  providers: [AnimalsService, AnimalTypesService],
  exports: [AnimalsService, AnimalTypesService],
})
export class AnimalsModule {}
