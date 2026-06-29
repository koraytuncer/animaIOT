import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DeviceGroupDocument = DeviceGroup & Document;

/** Cihaz gruplari — rollout hedefi icin (UI sonradan eklenebilir). */
@Schema({ timestamps: true })
export class DeviceGroup {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ type: [Types.ObjectId], ref: 'Device', default: [] })
  deviceIds: Types.ObjectId[];
}

export const DeviceGroupSchema = SchemaFactory.createForClass(DeviceGroup);
