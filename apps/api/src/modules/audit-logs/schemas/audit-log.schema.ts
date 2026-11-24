import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AuditAction, AUDIT_ACTION_VALUES } from '@repo/types';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ type: String, enum: AUDIT_ACTION_VALUES, required: true })
  action: AuditAction;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  adminUserId: Types.ObjectId;

  @Prop({ required: true })
  adminUserName: string;

  @Prop({ required: true })
  targetEntity: string;

  @Prop({ required: true })
  targetId: string;

  @Prop()
  targetLabel?: string;

  @Prop({ type: Object })
  details?: Record<string, unknown>;

  @Prop()
  ipAddress?: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

// Liste her zaman yeniden eskiye siralanir; filtreler aksiyon ve admin kullanici uzerinden
AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });
AuditLogSchema.index({ adminUserId: 1, createdAt: -1 });
