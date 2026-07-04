import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { WebhookDeliveryStatus, WEBHOOK_DELIVERY_STATUS_VALUES } from '@repo/types';

export type WebhookDeliveryDocument = WebhookDelivery & Document;

@Schema({ timestamps: true })
export class WebhookDelivery {
  @Prop({ type: Types.ObjectId, ref: 'Webhook' })
  webhookId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Partner', index: true })
  partnerId?: Types.ObjectId;

  @Prop({ required: true })
  event: string;

  @Prop({ required: true })
  url: string;

  @Prop()
  requestBody?: string;

  @Prop()
  responseStatus?: number;

  @Prop()
  responseBody?: string;

  @Prop({ type: String, enum: WEBHOOK_DELIVERY_STATUS_VALUES, default: WebhookDeliveryStatus.Pending })
  status: WebhookDeliveryStatus;

  @Prop()
  duration?: number;

  @Prop()
  errorMessage?: string;
}

export const WebhookDeliverySchema = SchemaFactory.createForClass(WebhookDelivery);

// Webhook bazli teslimat gecmisi (en yeni once)
WebhookDeliverySchema.index({ webhookId: 1, createdAt: -1 });
