import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AnimalTypeDocument = AnimalType & Document;

@Schema({ _id: false })
export class BreedOption {
  @Prop({ required: true })
  code: string;

  @Prop({ required: true })
  label: string;
}

export const BreedOptionSchema = SchemaFactory.createForClass(BreedOption);

@Schema({ collection: 'animaltypes', timestamps: true })
export class AnimalType {
  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ required: true })
  label: string;

  @Prop({ type: [BreedOptionSchema], default: [] })
  breeds: BreedOption[];

  @Prop({ default: true })
  active: boolean;
}

export const AnimalTypeSchema = SchemaFactory.createForClass(AnimalType);
