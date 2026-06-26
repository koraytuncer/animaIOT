import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AccountType, ACCOUNT_TYPE_VALUES, AdminRole, ADMIN_ROLE_VALUES } from '@repo/types';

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

  /** Admin kullanıcı rolü — yalnızca accountType='admin' olduğunda anlamlıdır. */
  @Prop({ type: String, enum: ADMIN_ROLE_VALUES })
  role?: AdminRole;

  /** Hesap aktif mi (admin kullanıcılar için). */
  @Prop({ default: true })
  isActive: boolean;

  /** Son giriş zamanı. */
  @Prop()
  lastLoginAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
