import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { GatewayStatus, GATEWAY_STATUS_VALUES } from '@repo/types';

export type GatewayDocument = Gateway & Document;

@Schema({ timestamps: true })
export class Gateway {
  @Prop({ required: true, unique: true })
  gatewayCode: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: GATEWAY_STATUS_VALUES, default: GatewayStatus.Offline })
  status: GatewayStatus;

  @Prop({ default: 0 })
  signalQuality: number;

  @Prop({ type: Object })
  location?: { lat: number; lng: number; address?: string };

  @Prop({ required: true })
  frequency: number;

  @Prop({ default: 0 })
  connectedDeviceCount: number;

  @Prop()
  lastSeenAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'Firma' })
  firmId?: Types.ObjectId;
}

export const GatewaySchema = SchemaFactory.createForClass(Gateway);
