import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  FirmaStatus,
  FIRMA_STATUS_VALUES,
  DeviceProtocol,
  DeviceTargetType,
  FirmwareMode,
  UpdatePolicy,
} from '@repo/types';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../common/database/soft-delete.plugin';

export type FirmaDocument = Firma & SoftDeleteFields & Document;

/** Firmaya atanan cihazlar için varsayılan config şablonu (admin yönetir). */
export interface FirmaDeviceDefaults {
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
export class Firma {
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
  @Prop({ required: true })
  apiKey: string;

  @Prop()
  webhookUrl?: string;

  @Prop({ required: true })
  webhookSecret: string;

  // --- Durum / onay ---
  @Prop({ type: String, enum: FIRMA_STATUS_VALUES, default: FirmaStatus.Pending })
  status: FirmaStatus;

  // --- Cihaz config şablonu (admin) ---
  @Prop({ type: Object })
  deviceDefaults?: FirmaDeviceDefaults;
}

export const FirmaSchema = SchemaFactory.createForClass(Firma);
FirmaSchema.plugin(softDeletePlugin);

// email benzersizligi yalnizca silinmemis kayitlar arasinda (soft delete uyumlu)
FirmaSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'email_active_unique' },
);
