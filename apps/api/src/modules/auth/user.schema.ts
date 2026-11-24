import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AccountType, ACCOUNT_TYPE_VALUES, AdminRole, ADMIN_ROLE_VALUES } from '@repo/types';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../common/database/soft-delete.plugin';

export type UserDocument = User & SoftDeleteFields & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, lowercase: true })
  email: string;

  @Prop()
  phone: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ default: 'TR' })
  country: string;

  @Prop({ default: 'tr' })
  language: string;

  /** Hesap tipi — bireysel, partner veya admin. */
  @Prop({ type: String, enum: ACCOUNT_TYPE_VALUES, default: AccountType.Individual })
  accountType: AccountType;

  /** Yalnız company tipi kullanıcılar için bağlı olduğu partner. */
  @Prop({ type: Types.ObjectId, ref: 'Partner' })
  partnerId?: Types.ObjectId;

  /** Admin kullanıcı rolü — yalnızca accountType='admin' olduğunda anlamlıdır. */
  @Prop({ type: String, enum: ADMIN_ROLE_VALUES })
  role?: AdminRole;

  /** Hesap aktif mi (admin kullanıcılar için). */
  @Prop({ default: true })
  isActive: boolean;

  /** Kurumsal kullanıcılar için şirket adı. */
  @Prop()
  companyName?: string;

  /** Kurumsal kullanıcılar için vergi numarası. */
  @Prop()
  taxNumber?: string;

  /** Kurumsal kullanıcılar için vergi dairesi. */
  @Prop()
  taxOffice?: string;

  /** Kurumsal kullanıcılar için şirket ülke kodu. */
  @Prop()
  companyCountryCode?: string;

  /** Kurumsal kullanıcılar için şirket şehir ID. */
  @Prop({ type: Types.ObjectId, ref: 'City' })
  companyCityId?: Types.ObjectId;

  /** Kurumsal kullanıcılar için şirket ilçe ID. */
  @Prop({ type: Types.ObjectId, ref: 'City.districts' })
  companyDistrictId?: Types.ObjectId;

  /** Son giriş zamanı. */
  @Prop()
  lastLoginAt?: Date;

  /** Son parola değişimi — bu andan önce üretilmiş access token'lar reddedilir (JwtStrategy). */
  @Prop()
  passwordChangedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.plugin(softDeletePlugin);

// Partnerin kullanicilarini listeleme sorgusu (admin-partners.service)
UserSchema.index({ partnerId: 1, accountType: 1 });

// email benzersizligi yalnizca silinmemis kayitlar arasinda (soft delete uyumlu)
UserSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'email_active_unique' },
);
