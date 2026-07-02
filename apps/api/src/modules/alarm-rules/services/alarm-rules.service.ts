import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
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

  /** Cihaz ve ciftlik ozelinde etkin olan esikleri coz (cihaz -> ciftlik -> sistem). */
  async getEffectiveThresholds(
    deviceId: Types.ObjectId,
    farmId?: Types.ObjectId,
  ): Promise<typeof DEFAULT_ALARM_THRESHOLDS & { enabled: boolean }> {
    let rule = await this.alarmRuleModel.findOne({
      scope: AlarmRuleScopes.Device,
      entityId: deviceId,
    });
    if (rule) {
      return { ...rule.thresholds, enabled: rule.enabled };
    }

    if (farmId) {
      rule = await this.alarmRuleModel.findOne({
        scope: AlarmRuleScopes.Farm,
        entityId: farmId,
      });
      if (rule) {
        return { ...rule.thresholds, enabled: rule.enabled };
      }
    }

    rule = await this.getSystemRule();
    return { ...rule.thresholds, enabled: rule.enabled };
  }
}
