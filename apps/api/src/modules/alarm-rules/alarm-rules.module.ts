import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { AlarmRule, AlarmRuleSchema } from './schemas/alarm-rule.schema';
import { AlarmRulesService } from './services/alarm-rules.service';
import { AdminAlarmRulesController } from './controllers/admin-alarm-rules.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AlarmRule.name, schema: AlarmRuleSchema }]),
    AuthModule,
  ],
  controllers: [AdminAlarmRulesController],
  providers: [AlarmRulesService, RolesGuard],
  exports: [AlarmRulesService, MongooseModule],
})
export class AlarmRulesModule {}
