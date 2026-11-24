import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AnimalStatus, AnimalGender, ANIMAL_STATUS_VALUES, ANIMAL_GENDER_VALUES } from './animal.enums';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../common/database/soft-delete.plugin';

export type AnimalDocument = Animal & SoftDeleteFields & Document;

export { AnimalStatus, AnimalGender } from './animal.enums';

@Schema({ timestamps: true })
export class Animal {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Farm' })
  farmId: Types.ObjectId;

  @Prop({ required: true })
  earTag: string;

  @Prop()
  name: string;

  @Prop({ type: String, enum: ANIMAL_GENDER_VALUES, required: true })
  gender: AnimalGender;

  @Prop({ required: true })
  animalType: string;

  @Prop({ required: true })
  breed: string;

  @Prop({ type: Date })
  birthDate: Date;

  @Prop({ type: String, enum: ANIMAL_STATUS_VALUES, default: AnimalStatus.Active })
  status: AnimalStatus;
}

export const AnimalSchema = SchemaFactory.createForClass(Animal);
AnimalSchema.plugin(softDeletePlugin);

// Ciftlik bazli listeleme ve dashboard sayimlari bu alan uzerinden filtreler
AnimalSchema.index({ farmId: 1, status: 1 });

// earTag benzersizligi yalnizca silinmemis kayitlar arasinda (soft delete uyumlu)
AnimalSchema.index(
  { earTag: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'earTag_active_unique' },
);
