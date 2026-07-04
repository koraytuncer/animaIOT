import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Alarm, AlarmSchema } from './schemas/alarm.schema';
import { AlarmsService } from './services/alarms.service';
import { AlarmEvaluationService } from './services/alarm-evaluation.service';
import { AlarmsController } from './controllers/alarms.controller';
import { AdminAlarmsController } from './controllers/admin-alarms.controller';
import { PartnerAlarmsController } from './controllers/partner-alarms.controller';
import { FarmsModule } from '../farms/farms.module';
import { AlarmRulesModule } from '../alarm-rules/alarm-rules.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { AuthModule } from '../auth/auth.module';
import { Device, DeviceSchema } from '../devices/device.schema';
import { Assignment, AssignmentSchema } from '../assignments/assignment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Alarm.name, schema: AlarmSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: Assignment.name, schema: AssignmentSchema },
    ]),
    FarmsModule,
    AlarmRulesModule,
    WebhooksModule,
    AuthModule,
  ],
  controllers: [AlarmsController, AdminAlarmsController, PartnerAlarmsController],
  providers: [AlarmsService, AlarmEvaluationService],
  exports: [AlarmsService, AlarmEvaluationService],
})
export class AlarmsModule {}
