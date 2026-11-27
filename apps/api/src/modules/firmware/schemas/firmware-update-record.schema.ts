import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { FirmwareUpdateStatus, FIRMWARE_UPDATE_STATUS_VALUES } from '@repo/types';

export type FirmwareUpdateRecordDocument = FirmwareUpdateRecord & Document;

@Schema({ timestamps: true })
export class FirmwareUpdateRecord {
  @Prop({ type: Types.ObjectId, ref: 'Device', required: true })
  deviceId: Types.ObjectId;

  @Prop({ required: true })
  deviceCode: string;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion', required: true })
  firmwareId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareRollout' })
  rolloutId?: Types.ObjectId;

  /**
   * Rollout geri alinirken acilan geri donus kaydi. `rolloutId` geri alinan rollout'u,
   * `firmwareId`/`toVersion` donulecek (eski) surumu gosterir. Cihaz icin normal bir
   * guncellemeden farki yoktur (ayni /ota/check → download → ack akisi).
   */
  @Prop({ default: false })
  isRollback: boolean;

  /** Kayit acilirken cihazin calistirdigi firmware — geri donus hedefi icin saklanir. */
  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion' })
  fromFirmwareId?: Types.ObjectId;

  @Prop({ required: true })
  fromVersion: string;

  @Prop({ required: true })
  toVersion: string;

  @Prop({ type: String, enum: FIRMWARE_UPDATE_STATUS_VALUES, default: FirmwareUpdateStatus.Pending })
  status: FirmwareUpdateStatus;

  @Prop({ default: 1 })
  attempt: number;

  @Prop()
  errorMessage?: string;

  /**
   * Cihazin firmware'i kac kez indirmeye basladigi. Ack gelmeden tekrar tekrar indiren
   * (flash sirasinda cokup yeniden baslayan) cihaz sonsuza kadar `update: true` almasin diye sayilir.
   */
  @Prop({ default: 0 })
  downloadCount: number;

  /** Guncellemenin cihaza /ota/check ile en son ne zaman teklif edildigi. */
  @Prop()
  lastOfferedAt?: Date;

  @Prop({ required: true })
  startedAt: Date;

  @Prop()
  completedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const FirmwareUpdateRecordSchema = SchemaFactory.createForClass(FirmwareUpdateRecord);

// /ota/check: cihazin aktif kaydi (her poll'da calisir — index'siz tam tarama yapiyordu)
FirmwareUpdateRecordSchema.index({ deviceId: 1, status: 1, createdAt: -1 });
// Rollout ilerleme sayimi / aktif kayit var mi kontrolu
FirmwareUpdateRecordSchema.index({ rolloutId: 1, status: 1 });
// Firmware detayindaki gecmis listesi
FirmwareUpdateRecordSchema.index({ firmwareId: 1, createdAt: -1 });
// Zaman asimina ugrayan aktif kayitlarin taranmasi
FirmwareUpdateRecordSchema.index({ status: 1, startedAt: 1 });
// Cihaz basina en fazla BIR aktif guncelleme kaydi — cakisan rollout'lar eskisini
// "supersede" eder; iki instance ayni anda kayit acamaz.
FirmwareUpdateRecordSchema.index(
  { deviceId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'in_progress'] } },
    name: 'deviceId_active_unique',
  },
);
