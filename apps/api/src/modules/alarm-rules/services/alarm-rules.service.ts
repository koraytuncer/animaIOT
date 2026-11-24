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

type EffectiveThresholds = typeof DEFAULT_ALARM_THRESHOLDS & { enabled: boolean };

/** Efektif esik onbellegi omru — her telemetri okumasinda 1-4 kural sorgusu yapilmasin. */
const THRESHOLD_CACHE_TTL_MS = 30_000;
const THRESHOLD_CACHE_MAX = 20_000;

@Injectable()
export class AlarmRulesService {
  /**
   * Surec-ici kisa omurlu onbellek (cihaz/ciftlik/partner anahtarli). Kural degisince
   * bu instance'ta hemen temizlenir; diger instance'lar en gec TTL kadar eski kural gorur.
   */
  private readonly thresholdCache = new Map<
    string,
    { value: EffectiveThresholds; expiresAt: number }
  >();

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

  /** Kural degisti — efektif esik onbellegini bosalt. */
  invalidateThresholdCache(): void {
    this.thresholdCache.clear();
  }

  /** Sistem varsayilan alarm kuralini guncelle. */
  async updateSystemRule(dto: UpdateSystemAlarmRuleDto) {
    this.invalidateThresholdCache();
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
    this.invalidateThresholdCache();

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
    this.invalidateThresholdCache();
    return this.getPartnerRule(partnerId);
  }

  /**
   * Etkin esikleri coz: cihaz -> ciftlik -> partner -> sistem (ilk bulunan kazanir).
   * Tum kapsamlar tek sorguda okunur ve sonuc kisa sureligine onbelleklenir.
   */
  async getEffectiveThresholds(
    deviceId: Types.ObjectId,
    farmId?: Types.ObjectId,
    partnerId?: Types.ObjectId,
  ): Promise<EffectiveThresholds> {
    const cacheKey = [deviceId, farmId, partnerId]
      .map((id) => id?.toString() ?? '')
      .join('|');
    const now = Date.now();
    const cached = this.thresholdCache.get(cacheKey);
    if (cached && cached.expiresAt > now) return cached.value;

    const scopes: Array<{ scope: AlarmRuleScope; entityId: Types.ObjectId }> = [
      { scope: AlarmRuleScopes.Device, entityId: deviceId },
    ];
    if (farmId) scopes.push({ scope: AlarmRuleScopes.Farm, entityId: farmId });
    if (partnerId) scopes.push({ scope: AlarmRuleScopes.Partner, entityId: partnerId });

    const rules = await this.alarmRuleModel
      .find({ $or: [...scopes, { scope: AlarmRuleScopes.System }] })
      .lean();

    // Oncelik: scopes dizisindeki sira (cihaz, ciftlik, partner), en sonda sistem kurali
    let match = scopes
      .map((query) =>
        rules.find(
          (rule) =>
            rule.scope === query.scope &&
            rule.entityId?.toString() === query.entityId.toString(),
        ),
      )
      .find((rule) => rule !== undefined);
    match ??= rules.find((rule) => rule.scope === AlarmRuleScopes.System);

    let value: EffectiveThresholds;
    if (match) {
      value = { ...match.thresholds, enabled: match.enabled };
    } else {
      // Sistem kurali henuz yok — olustur (ilk calistirma)
      const systemRule = await this.getSystemRule();
      value = { ...systemRule.thresholds, enabled: systemRule.enabled };
    }

    if (this.thresholdCache.size >= THRESHOLD_CACHE_MAX) this.thresholdCache.clear();
    this.thresholdCache.set(cacheKey, {
      value,
      expiresAt: now + THRESHOLD_CACHE_TTL_MS,
    });
    return value;
  }
}
