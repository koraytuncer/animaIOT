import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AlarmRule, AlarmRuleDocument } from '../schemas/alarm-rule.schema';
import {
  AlarmRuleScopes,
  DEFAULT_ALARM_THRESHOLDS,
  type AlarmRuleScope,
} from '../schemas/alarm-rule.constants';
import { UpdatePartnerAlarmRuleDto, UpdateSystemAlarmRuleDto } from '../dto/alarm-rules.dto';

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

  /** Partner varsayilan kuralini getir; override yoksa sistem kurali miras alinir. */
  async getPartnerRule(partnerId: Types.ObjectId) {
    const rule = await this.alarmRuleModel.findOne({
      scope: AlarmRuleScopes.Partner,
      entityId: partnerId,
    });
    if (rule) {
      return { thresholds: rule.thresholds, enabled: rule.enabled, inherited: false };
    }
    const systemRule = await this.getSystemRule();
    return {
      thresholds: systemRule.thresholds,
      enabled: systemRule.enabled,
      inherited: true,
    };
  }

  /**
   * Partner varsayilan kuralini olustur/guncelle (upsert). Partner yalnizca sayisal
   * esikleri degistirir; coverOpenAlert ve enabled admin kararidir, mevcut
   * partner override'indan (yoksa sistem varsayilanindan) miras alinir.
   */
  async updatePartnerRule(partnerId: Types.ObjectId, dto: UpdatePartnerAlarmRuleDto) {
    const existing = await this.alarmRuleModel.findOne({
      scope: AlarmRuleScopes.Partner,
      entityId: partnerId,
    });
    const base = existing ?? (await this.getSystemRule());

    const rule = await this.alarmRuleModel.findOneAndUpdate(
      { scope: AlarmRuleScopes.Partner, entityId: partnerId },
      {
        $set: {
          thresholds: { ...dto.thresholds, coverOpenAlert: base.thresholds.coverOpenAlert },
          enabled: base.enabled,
        },
      },
      { returnDocument: 'after', upsert: true },
    );
    return { thresholds: rule.thresholds, enabled: rule.enabled, inherited: false };
  }

  /** Partner override'ini kaldir — sistem varsayilanina geri doner. */
  async resetPartnerRule(partnerId: Types.ObjectId) {
    await this.alarmRuleModel.deleteOne({
      scope: AlarmRuleScopes.Partner,
      entityId: partnerId,
    });
    return this.getPartnerRule(partnerId);
  }

  /** Etkin esikleri coz: cihaz -> ciftlik -> partner -> sistem (ilk bulunan kazanir). */
  async getEffectiveThresholds(
    deviceId: Types.ObjectId,
    farmId?: Types.ObjectId,
    partnerId?: Types.ObjectId,
  ): Promise<typeof DEFAULT_ALARM_THRESHOLDS & { enabled: boolean }> {
    const scopes: Array<{ scope: AlarmRuleScope; entityId: Types.ObjectId }> = [
      { scope: AlarmRuleScopes.Device, entityId: deviceId },
    ];
    if (farmId) scopes.push({ scope: AlarmRuleScopes.Farm, entityId: farmId });
    if (partnerId) scopes.push({ scope: AlarmRuleScopes.Partner, entityId: partnerId });

    for (const query of scopes) {
      const rule = await this.alarmRuleModel.findOne(query);
      if (rule) {
        return { ...rule.thresholds, enabled: rule.enabled };
      }
    }

    const systemRule = await this.getSystemRule();
    return { ...systemRule.thresholds, enabled: systemRule.enabled };
  }
}
