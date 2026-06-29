import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { FirmwareUpdateStatus, FIRMWARE_UPDATE_STATUS_VALUES } from '@repo/types';

export type FirmwareUpdateRecordDocument = FirmwareUpdateRecord & Document;

@Schema({ timestamps: true })
export class FirmwareUpdateRecord {
  @Prop({ type: Types.ObjectId, ref: 'Device', required: true })
  deviceId: Types.ObjectId;

  @Prop({ required: true })
  deviceCode: string;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion', required: true })
  firmwareId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareRollout' })
  rolloutId?: Types.ObjectId;

  @Prop({ required: true })
  fromVersion: string;

  @Prop({ required: true })
  toVersion: string;

  @Prop({ type: String, enum: FIRMWARE_UPDATE_STATUS_VALUES, default: FirmwareUpdateStatus.Pending })
  status: FirmwareUpdateStatus;

  @Prop({ default: 1 })
  attempt: number;

  @Prop()
  errorMessage?: string;

  @Prop({ required: true })
  startedAt: Date;

  @Prop()
  completedAt?: Date;
}

export const FirmwareUpdateRecordSchema = SchemaFactory.createForClass(FirmwareUpdateRecord);
