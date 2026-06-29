import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AlarmRule, AlarmRuleDocument } from '../schemas/alarm-rule.schema';
import {
  AlarmRuleScopes,
  DEFAULT_ALARM_THRESHOLDS,
} from '../schemas/alarm-rule.constants';
import { UpdateSystemAlarmRuleDto } from '../dto/alarm-rules.dto';

@Injectable()
export class AlarmRulesService {
  constructor(
    @InjectModel(AlarmRule.name)
    private alarmRuleModel: Model<AlarmRuleDocument>,
  ) {}

  /** Sistem varsayilan alarm kuralini getir (yoksa olustur). */
  async getSystemRule() {
    let rule = await this.alarmRuleModel.findOne({ scope: AlarmRuleScopes.System });
    if (!rule) {
      rule = await this.alarmRuleModel.create({
        scope: AlarmRuleScopes.System,
        thresholds: { ...DEFAULT_ALARM_THRESHOLDS },
        enabled: true,
      });
    }
    return rule;
  }

  /** Sistem varsayilan alarm kuralini guncelle. */
  async updateSystemRule(dto: UpdateSystemAlarmRuleDto) {
    return this.alarmRuleModel.findOneAndUpdate(
      { scope: AlarmRuleScopes.System },
      {
        $set: {
          thresholds: dto.thresholds,
          ...(dto.enabled !== undefined ? { enabled: dto.enabled } : {}),
        },
      },
      { returnDocument: 'after', upsert: true },
    );
  }
}
