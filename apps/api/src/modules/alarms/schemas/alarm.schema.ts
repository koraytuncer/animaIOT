import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AlarmType, AlarmStatus, ALARM_TYPE_VALUES, ALARM_STATUS_VALUES } from './alarm.constants';

export type AlarmDocument = Alarm & Document;

@Schema({ timestamps: true })
export class Alarm {
  @Prop({ type: Types.ObjectId, ref: 'Device', required: true, index: true })
  deviceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Farm', index: true })
  farmId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Partner', index: true })
  partnerId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Animal', index: true })
  animalId?: Types.ObjectId;

  @Prop({ type: String, enum: ALARM_TYPE_VALUES, required: true })
  type: AlarmType;

  @Prop({ type: String, required: true })
  metric: string;

  @Prop({ type: Number, required: true })
  value: number;

  @Prop({ type: Number, required: true })
  threshold: number;

  @Prop({ type: String, enum: ALARM_STATUS_VALUES, required: true, default: AlarmStatus.Active })
  status: AlarmStatus;

  @Prop({ type: Date })
  resolvedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AlarmSchema = SchemaFactory.createForClass(Alarm);

AlarmSchema.index({ deviceId: 1, type: 1, status: 1 });

// Cihaz + tip basina en fazla BIR aktif alarm — es zamanli degerlendirmelerde (veya birden
// fazla API instance'inda) cift alarm/webhook olusmasini DB seviyesinde engeller.
AlarmSchema.index(
  { deviceId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'active' },
    name: 'deviceId_type_active_unique',
  },
);
