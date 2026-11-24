import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  PartnerStatus,
  PARTNER_STATUS_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  UpdatePolicy,
} from '@repo/types';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../common/database/soft-delete.plugin';

export type PartnerDocument = Partner & SoftDeleteFields & Document;

/** Partnere atanan cihazlar için varsayılan config şablonu (admin yönetir). */
export interface PartnerDeviceDefaults {
  protocol?: DeviceProtocol;
  targetType?: DeviceTargetType;
  targetEndpoint?: string;
  updatePolicy?: UpdatePolicy;
  /** @deprecated updatePolicy kullanın */
  firmwareMode?: FirmwareMode;
  intervalSec?: number;
  lora?: { gateway?: string; frequency?: number; spreadingFactor?: number };
}

@Schema({ timestamps: true })
export class Partner {
  // --- Kayıt (zorunlu) ---
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, lowercase: true })
  email: string;

  @Prop({ required: true })
  phone: string;

  // --- Profil (sonradan ayarlardan doldurulur) ---
  @Prop()
  taxNumber?: string;

  @Prop()
  taxOffice?: string;

  @Prop()
  billingAddress?: string;

  @Prop()
  contactName?: string;

  @Prop({ default: 'TR' })
  country?: string;

  // --- Lokasyon (onboarding wizard'da doldurulur, bireysel çiftlik ile aynı taksonomi) ---
  @Prop()
  countryCode?: string;

  @Prop({ type: Types.ObjectId, ref: 'City' })
  cityId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  districtId?: Types.ObjectId;

  /** @deprecated cityId/districtId kullanın — geriye dönük uyumluluk için kaldı */
  @Prop()
  city?: string;

  @Prop()
  website?: string;

  @Prop()
  logoUrl?: string;

  // --- Entegrasyon (sistem üretir) ---
  /** SHA-256 hash — ham anahtar yalnızca oluşturma/yenilemede bir kez döner. */
  @Prop({ required: true })
  apiKey: string;

  /** Maskelenmiş gösterim için son 4 karakter (ham anahtarın). */
  @Prop()
  apiKeyHint?: string;

  @Prop()
  webhookUrl?: string;

  @Prop({ required: true })
  webhookSecret: string;

  @Prop()
  webhookSecretHint?: string;

  // --- Durum / onay ---
  @Prop({ type: String, enum: PARTNER_STATUS_VALUES, default: PartnerStatus.Pending })
  status: PartnerStatus;

  // --- Cihaz config şablonu (admin) ---
  @Prop({ type: Object })
  deviceDefaults?: PartnerDeviceDefaults;
}

export const PartnerSchema = SchemaFactory.createForClass(Partner);
PartnerSchema.plugin(softDeletePlugin);

// Entegrasyon API'si (`/v1/*`) her istekte apiKey hash'i ile partner arar
PartnerSchema.index(
  { apiKey: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'apiKey_active_unique' },
);

// email benzersizligi yalnizca silinmemis kayitlar arasinda (soft delete uyumlu)
PartnerSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'email_active_unique' },
);
