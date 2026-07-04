import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../common/database/soft-delete.plugin';

export type FarmDocument = Farm & SoftDeleteFields & Document;

@Schema({ timestamps: true })
export class Farm {
  @Prop({ type: Types.ObjectId, required: true, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, default: 'TR' })
  countryCode: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'City' })
  cityId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'City.districts' })
  districtId?: Types.ObjectId;
}

export const FarmSchema = SchemaFactory.createForClass(Farm);
FarmSchema.plugin(softDeletePlugin);

// Kullanicinin ciftliklerini listeleme sorgusu (FarmsService.findAll)
FarmSchema.index({ userId: 1 });
