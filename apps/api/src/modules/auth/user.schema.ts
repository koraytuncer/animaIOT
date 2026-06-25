import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AccountType, ACCOUNT_TYPE_VALUES } from '@repo/types';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop()
  phone: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ default: 'TR' })
  country: string;

  @Prop({ default: 'tr' })
  language: string;

  /** Hesap tipi — bireysel, firma veya admin. */
  @Prop({ type: String, enum: ACCOUNT_TYPE_VALUES, default: AccountType.Individual })
  accountType: AccountType;

  /** Yalnız company tipi kullanıcılar için bağlı olduğu firma. */
  @Prop({ type: Types.ObjectId, ref: 'Firma' })
  firmaId?: Types.ObjectId;
}

export const UserSchema = SchemaFactory.createForClass(User);
