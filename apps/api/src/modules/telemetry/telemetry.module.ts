import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Telemetry, TelemetrySchema } from './telemetry.schema';
import { TelemetryService } from './telemetry.service';
import { TelemetryController } from './telemetry.controller';
import { MqttConsumerService } from './mqtt-consumer.service';
import { DevicesModule } from '../devices/devices.module';
import { AssignmentsModule } from '../assignments/assignments.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Telemetry.name, schema: TelemetrySchema },
    ]),
    DevicesModule,
    AssignmentsModule,
  ],
  controllers: [TelemetryController],
  providers: [TelemetryService, MqttConsumerService],
})
export class TelemetryModule {}
