import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PasswordResetTokenDocument = PasswordResetToken & Document;

/** "Şifremi unuttum" bağlantısının tek kullanımlık token'ı. */
@Schema({ timestamps: true })
export class PasswordResetToken {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  /** Ham token asla saklanmaz (yalnızca e-postadaki bağlantıda bulunur), yalnızca sha256 hash'i. */
  @Prop({ required: true, unique: true })
  tokenHash: string;

  /** TTL index: süresi dolan kayıtlar MongoDB tarafından otomatik silinir. */
  @Prop({ required: true, expires: 0 })
  expiresAt: Date;

  /** Kullanıldığı (ya da yeni bağlantı/şifre sıfırlamayla geçersiz kılındığı) an. */
  @Prop()
  usedAt?: Date;

  createdAt?: Date;
}

export const PasswordResetTokenSchema = SchemaFactory.createForClass(PasswordResetToken);
