import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type DeviceDocument = Device & Document;

export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  UNKNOWN = 'unknown',
}

@Schema({ timestamps: true })
export class Device {
  @Prop({ required: true, unique: true })
  deviceCode: string;

  @Prop()
  firmwareVersion: string;

  @Prop()
  lastSeenAt: Date;

  @Prop({ enum: DeviceStatus, default: DeviceStatus.UNKNOWN })
  status: DeviceStatus;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
