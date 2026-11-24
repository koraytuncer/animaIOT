import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  TicketStatus,
  TICKET_STATUS_VALUES,
  TicketPriority,
  TICKET_PRIORITY_VALUES,
} from '@repo/types';

export type TicketDocument = Ticket & Document;

@Schema({ timestamps: true })
export class Ticket {
  /** Talebi açan partner. */
  @Prop({ type: Types.ObjectId, required: true, ref: 'Partner' })
  partnerId: Types.ObjectId;

  /** İlgili cihaz (opsiyonel — genel talep olabilir). */
  @Prop({ type: Types.ObjectId, ref: 'Device' })
  deviceId?: Types.ObjectId;

  /** Talebi açan kullanıcı. */
  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  createdBy: Types.ObjectId;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: String, enum: TICKET_STATUS_VALUES, default: TicketStatus.Open })
  status: TicketStatus;

  @Prop({ type: String, enum: TICKET_PRIORITY_VALUES, default: TicketPriority.Normal })
  priority: TicketPriority;

  /** Admin yanıtı. */
  @Prop()
  adminResponse?: string;
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);

// Partnerin kendi talepleri (yeniden eskiye) ve admin durum filtreli liste
TicketSchema.index({ partnerId: 1, createdAt: -1 });
TicketSchema.index({ status: 1, createdAt: -1 });
