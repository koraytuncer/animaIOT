import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  DEFAULT_FIRMWARE_UPDATE_STATUS,
  DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  DEFAULT_ROLLOUT_TARGET_TYPE,
  FIRMWARE_UPDATE_STATUS_VALUES,
  type FirmwareUpdateStatus,
  ROLLOUT_SCHEDULE_TYPE_VALUES,
  type RolloutScheduleType,
  ROLLOUT_TARGET_TYPE_VALUES,
  type RolloutTargetType,
} from './firmware-rollout.constants';

export type FirmwareRolloutDocument = FirmwareRollout & Document;

export interface RolloutTarget {
  deviceIds?: Types.ObjectId[];
  firmIds?: Types.ObjectId[];
  hardwareType?: string;
  configProfileId?: Types.ObjectId;
  deviceGroupId?: Types.ObjectId;
}

@Schema({ timestamps: true })
export class FirmwareRollout {
  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion', required: true })
  firmwareId: Types.ObjectId;

  @Prop({ required: true })
  firmwareVersion: string;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion' })
  rollbackFirmwareId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;

  @Prop({
    type: String,
    enum: ROLLOUT_TARGET_TYPE_VALUES,
    default: DEFAULT_ROLLOUT_TARGET_TYPE,
  })
  targetType: RolloutTargetType;

  @Prop({ type: Object })
  target?: RolloutTarget;

  @Prop({ type: [Types.ObjectId], ref: 'Firma' })
  targetFirmIds?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Device' })
  targetDeviceIds?: Types.ObjectId[];

  @Prop({
    type: String,
    enum: ROLLOUT_SCHEDULE_TYPE_VALUES,
    default: DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  })
  scheduleType: RolloutScheduleType;

  @Prop()
  scheduledAt?: Date;

  @Prop()
  startedAt?: Date;

  @Prop()
  finishedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop()
  percentage?: number;

  @Prop({
    type: String,
    enum: FIRMWARE_UPDATE_STATUS_VALUES,
    default: DEFAULT_FIRMWARE_UPDATE_STATUS,
  })
  status: FirmwareUpdateStatus;

  @Prop({ default: 0 })
  totalDevices: number;

  @Prop({ default: 0 })
  successCount: number;

  @Prop({ default: 0 })
  failedCount: number;
}

export const FirmwareRolloutSchema = SchemaFactory.createForClass(FirmwareRollout);
