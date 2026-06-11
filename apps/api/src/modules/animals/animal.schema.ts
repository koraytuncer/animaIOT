import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AnimalStatus, AnimalGender } from './animal.enums';

export type AnimalDocument = Animal & Document;

export { AnimalStatus, AnimalGender } from './animal.enums';

@Schema({ timestamps: true })
export class Animal {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Farm' })
  farmId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  earTag: string;

  @Prop()
  name: string;

  @Prop({ enum: AnimalGender, required: true })
  gender: AnimalGender;

  @Prop({ required: true })
  animalType: string;

  @Prop({ required: true })
  breed: string;

  @Prop({ type: Date })
  birthDate: Date;

  @Prop({ enum: AnimalStatus, default: AnimalStatus.ACTIVE })
  status: AnimalStatus;
}

export const AnimalSchema = SchemaFactory.createForClass(Animal);
