import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Animal, AnimalSchema } from '../animals/animal.schema';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';
import { FarmsModule } from '../farms/farms.module';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Animal.name, schema: AnimalSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
    FarmsModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
