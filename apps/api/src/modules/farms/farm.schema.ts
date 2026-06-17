import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FarmDocument = Farm & Document;

@Schema({ timestamps: true })
export class Farm {
  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  cityCode: string;

  @Prop()
  districtCode?: string;
}

export const FarmSchema = SchemaFactory.createForClass(Farm);
