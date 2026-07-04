import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { GatewayStatus, GATEWAY_STATUS_VALUES } from '@repo/types';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../../common/database/soft-delete.plugin';

export type GatewayDocument = Gateway & SoftDeleteFields & Document;

@Schema({ timestamps: true })
export class Gateway {
  @Prop({ required: true })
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

  @Prop({ type: Types.ObjectId, ref: 'Partner' })
  partnerId?: Types.ObjectId;
}

export const GatewaySchema = SchemaFactory.createForClass(Gateway);
GatewaySchema.plugin(softDeletePlugin);

// Partner bazli gateway listeleme
GatewaySchema.index({ partnerId: 1 });

// gatewayCode benzersizligi yalnizca silinmemis kayitlar arasinda (soft delete uyumlu)
GatewaySchema.index(
  { gatewayCode: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'gatewayCode_active_unique' },
);
