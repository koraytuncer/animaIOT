import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AnimalDocument = Animal & Document;

export enum AnimalStatus {
  ACTIVE = 'active',
  SICK = 'sick',
  SOLD = 'sold',
  DEAD = 'dead',
}

@Schema({ timestamps: true })
export class Animal {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Farm' })
  farmId: Types.ObjectId;

  @Prop({ required: true })
  earTag: string;

  @Prop()
  name: string;

  @Prop()
  species: string;

  @Prop()
  breed: string;

  @Prop()
  birthDate: Date;

  @Prop({ enum: AnimalStatus, default: AnimalStatus.ACTIVE })
  status: AnimalStatus;
}

export const AnimalSchema = SchemaFactory.createForClass(Animal);
