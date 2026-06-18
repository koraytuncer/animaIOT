import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CityDocument = City & Document;

@Schema()
export class DistrictOption {
  _id: Types.ObjectId;

  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  label: string;
}

export const DistrictOptionSchema =
  SchemaFactory.createForClass(DistrictOption);

@Schema({ collection: 'cities', timestamps: true, autoIndex: false })
export class City {
  @Prop({ required: true })
  countryCode: string;

  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  label: string;

  @Prop({ type: [DistrictOptionSchema], default: [] })
  districts: DistrictOption[];

  @Prop({ default: true })
  active: boolean;
}

export const CitySchema = SchemaFactory.createForClass(City);
CitySchema.index({ countryCode: 1, code: 1 }, { unique: true });
