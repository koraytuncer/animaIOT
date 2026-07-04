import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AlarmRule, AlarmRuleDocument } from '../schemas/alarm-rule.schema';
import {
  AlarmRuleScopes,
  DEFAULT_ALARM_THRESHOLDS,
  type AlarmRuleScope,
} from '../schemas/alarm-rule.constants';
import { UpdateFirmaAlarmRuleDto, UpdateSystemAlarmRuleDto } from '../dto/alarm-rules.dto';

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

  /** Firma varsayilan kuralini getir; override yoksa sistem kurali miras alinir. */
  async getFirmaRule(firmaId: Types.ObjectId) {
    const rule = await this.alarmRuleModel.findOne({
      scope: AlarmRuleScopes.Firma,
      entityId: firmaId,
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
   * Firma varsayilan kuralini olustur/guncelle (upsert). Firma yalnizca sayisal
   * esikleri degistirir; coverOpenAlert ve enabled admin kararidir, mevcut
   * firma override'indan (yoksa sistem varsayilanindan) miras alinir.
   */
  async updateFirmaRule(firmaId: Types.ObjectId, dto: UpdateFirmaAlarmRuleDto) {
    const existing = await this.alarmRuleModel.findOne({
      scope: AlarmRuleScopes.Firma,
      entityId: firmaId,
    });
    const base = existing ?? (await this.getSystemRule());

    const rule = await this.alarmRuleModel.findOneAndUpdate(
      { scope: AlarmRuleScopes.Firma, entityId: firmaId },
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

  /** Firma override'ini kaldir — sistem varsayilanina geri doner. */
  async resetFirmaRule(firmaId: Types.ObjectId) {
    await this.alarmRuleModel.deleteOne({
      scope: AlarmRuleScopes.Firma,
      entityId: firmaId,
    });
    return this.getFirmaRule(firmaId);
  }

  /** Etkin esikleri coz: cihaz -> ciftlik -> firma -> sistem (ilk bulunan kazanir). */
  async getEffectiveThresholds(
    deviceId: Types.ObjectId,
    farmId?: Types.ObjectId,
    firmaId?: Types.ObjectId,
  ): Promise<typeof DEFAULT_ALARM_THRESHOLDS & { enabled: boolean }> {
    const scopes: Array<{ scope: AlarmRuleScope; entityId: Types.ObjectId }> = [
      { scope: AlarmRuleScopes.Device, entityId: deviceId },
    ];
    if (farmId) scopes.push({ scope: AlarmRuleScopes.Farm, entityId: farmId });
    if (firmaId) scopes.push({ scope: AlarmRuleScopes.Firma, entityId: firmaId });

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
