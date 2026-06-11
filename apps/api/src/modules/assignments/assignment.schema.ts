import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AssignmentDocument = Assignment & Document;

@Schema({ timestamps: true })
export class Assignment {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Animal' })
  animalId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Device' })
  deviceId: Types.ObjectId;

  @Prop({ type: Date, required: true, default: () => new Date() })
  startDate: Date;

  @Prop({ type: Date, default: null })
  endDate: Date | null;
}

export const AssignmentSchema = SchemaFactory.createForClass(Assignment);

// Compound index'ler: aktif atama sorgularını hızlandırır
AssignmentSchema.index({ animalId: 1, endDate: 1 });
AssignmentSchema.index({ deviceId: 1, endDate: 1 });
