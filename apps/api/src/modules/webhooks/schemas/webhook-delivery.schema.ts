import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { WebhookDeliveryStatus, WEBHOOK_DELIVERY_STATUS_VALUES } from '@repo/types';

export type WebhookDeliveryDocument = WebhookDelivery & Document;

/** Teslimat kayitlari bu sureden sonra otomatik silinir (TTL index). */
export const WEBHOOK_DELIVERY_RETENTION_SECONDS = 30 * 24 * 60 * 60;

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

  /** Yapilan gonderim denemesi sayisi. */
  @Prop({ default: 0 })
  attempt: number;

  /**
   * Bir sonraki denemenin en erken zamani. Kalici retry durumu: surec yeniden baslasa
   * bile periyodik is `pending` + suresi gelmis kayitlari yeniden surer.
   */
  @Prop()
  nextAttemptAt?: Date;

  /** Bir instance gonderimi ustlendiginde kisa sureli kilit — cift gonderimi onler. */
  @Prop()
  lockedUntil?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const WebhookDeliverySchema = SchemaFactory.createForClass(WebhookDelivery);

// Webhook bazli teslimat gecmisi (en yeni once)
WebhookDeliverySchema.index({ webhookId: 1, createdAt: -1 });
// Retry isi: suresi gelmis bekleyen teslimatlar
WebhookDeliverySchema.index({ status: 1, nextAttemptAt: 1 });
// Retention: eski teslimat kayitlari otomatik silinir
WebhookDeliverySchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: WEBHOOK_DELIVERY_RETENTION_SECONDS, name: 'createdAt_ttl' },
);
