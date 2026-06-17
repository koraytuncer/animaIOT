import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Device, DeviceSchema } from './device.schema';
import { DevicesService } from './devices.service';
import { DevicesController } from './devices.controller';
import { FarmsModule } from '../farms/farms.module';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Device.name, schema: DeviceSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
    FarmsModule,
  ],
  controllers: [DevicesController],
  providers: [DevicesService],
  exports: [DevicesService],
})
export class DevicesModule {}
