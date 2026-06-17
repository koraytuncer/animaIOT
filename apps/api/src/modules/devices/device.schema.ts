import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DeviceDocument = Device & Document;

export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  UNKNOWN = 'unknown',
}

@Schema({ timestamps: true })
export class Device {
  /** Cihazın şu an atandığı çiftlik; devir = bu alanın güncellenmesi. */
  @Prop({ type: Types.ObjectId, required: true, ref: 'Farm' })
  farmId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  deviceCode: string;

  @Prop()
  firmwareVersion: string;

  @Prop()
  lastSeenAt: Date;

  @Prop({ enum: DeviceStatus, default: DeviceStatus.OFFLINE })
  status: DeviceStatus;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
