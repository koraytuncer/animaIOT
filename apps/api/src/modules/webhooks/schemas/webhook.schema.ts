import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../../common/database/soft-delete.plugin';

export type WebhookDocument = Webhook & SoftDeleteFields & Document;

@Schema({ timestamps: true })
export class Webhook {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  secret: string;

  @Prop()
  secretHint?: string;

  @Prop({ type: [String], required: true })
  events: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Partner' })
  partnerId?: Types.ObjectId;
}

export const WebhookSchema = SchemaFactory.createForClass(Webhook);
WebhookSchema.plugin(softDeletePlugin);
