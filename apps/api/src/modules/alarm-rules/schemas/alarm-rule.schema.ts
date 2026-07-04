import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  ALARM_RULE_SCOPE_VALUES,
  DEFAULT_ALARM_THRESHOLDS,
  type AlarmRuleScope,
  type AlarmThresholds,
} from './alarm-rule.constants';

export type AlarmRuleDocument = AlarmRule & Document;

@Schema({ timestamps: true })
export class AlarmRule {
  @Prop({ type: String, enum: ALARM_RULE_SCOPE_VALUES, required: true })
  scope: AlarmRuleScope;

  /** partner, farm veya device scope icin hedef kayit */
  @Prop({ type: Types.ObjectId })
  entityId?: Types.ObjectId;

  @Prop({ type: Object, default: () => ({ ...DEFAULT_ALARM_THRESHOLDS }) })
  thresholds: AlarmThresholds;

  @Prop({ default: true })
  enabled: boolean;
}

export const AlarmRuleSchema = SchemaFactory.createForClass(AlarmRule);

AlarmRuleSchema.index(
  { scope: 1 },
  { unique: true, partialFilterExpression: { scope: 'system' } },
);
AlarmRuleSchema.index(
  { scope: 1, entityId: 1 },
  {
    unique: true,
    partialFilterExpression: { scope: { $in: ['partner', 'farm', 'device'] } },
  },
);
