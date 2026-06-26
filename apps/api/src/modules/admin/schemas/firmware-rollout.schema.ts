import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { FirmwareUpdateStatus, FIRMWARE_UPDATE_STATUS_VALUES } from '@repo/types';

export type FirmwareRolloutDocument = FirmwareRollout & Document;

@Schema({ timestamps: true })
export class FirmwareRollout {
  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion', required: true })
  firmwareId: Types.ObjectId;

  @Prop({ required: true })
  firmwareVersion: string;

  @Prop({ type: [Types.ObjectId], ref: 'Firma' })
  targetFirmIds?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Device' })
  targetDeviceIds?: Types.ObjectId[];

  @Prop()
  scheduledAt?: Date;

  @Prop({ type: String, enum: FIRMWARE_UPDATE_STATUS_VALUES, default: FirmwareUpdateStatus.Pending })
  status: FirmwareUpdateStatus;

  @Prop({ default: 0 })
  totalDevices: number;

  @Prop({ default: 0 })
  successCount: number;

  @Prop({ default: 0 })
  failedCount: number;
}

export const FirmwareRolloutSchema = SchemaFactory.createForClass(FirmwareRollout);
