import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  DEFAULT_FIRMWARE_UPDATE_STATUS,
  DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  DEFAULT_ROLLOUT_TARGET_TYPE,
  FIRMWARE_UPDATE_STATUS_VALUES,
  type FirmwareUpdateStatus,
  ROLLOUT_ROLLBACK_TRIGGER_VALUES,
  type RolloutRollbackTrigger,
  ROLLOUT_SCHEDULE_TYPE_VALUES,
  type RolloutScheduleType,
  ROLLOUT_TARGET_TYPE_VALUES,
  type RolloutTargetType,
} from './firmware-rollout.constants';

export type FirmwareRolloutDocument = FirmwareRollout & Document;

export interface RolloutTarget {
  deviceIds?: Types.ObjectId[];
  partnerIds?: Types.ObjectId[];
  hardwareType?: string;
  configProfileId?: Types.ObjectId;
}

@Schema({ timestamps: true })
export class FirmwareRollout {
  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion', required: true })
  firmwareId: Types.ObjectId;

  @Prop({ required: true })
  firmwareVersion: string;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion' })
  rollbackFirmwareId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;

  @Prop({
    type: String,
    enum: ROLLOUT_TARGET_TYPE_VALUES,
    default: DEFAULT_ROLLOUT_TARGET_TYPE,
  })
  targetType: RolloutTargetType;

  @Prop({ type: Object })
  target?: RolloutTarget;

  @Prop({ type: [Types.ObjectId], ref: 'Partner' })
  targetPartnerIds?: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Device' })
  targetDeviceIds?: Types.ObjectId[];

  @Prop({
    type: String,
    enum: ROLLOUT_SCHEDULE_TYPE_VALUES,
    default: DEFAULT_ROLLOUT_SCHEDULE_TYPE,
  })
  scheduleType: RolloutScheduleType;

  @Prop()
  scheduledAt?: Date;

  @Prop()
  startedAt?: Date;

  @Prop()
  finishedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop()
  percentage?: number;

  @Prop({
    type: String,
    enum: FIRMWARE_UPDATE_STATUS_VALUES,
    default: DEFAULT_FIRMWARE_UPDATE_STATUS,
  })
  status: FirmwareUpdateStatus;

  @Prop({ default: 0 })
  totalDevices: number;

  @Prop({ default: 0 })
  successCount: number;

  @Prop({ default: 0 })
  failedCount: number;

  /** Hedeflenen ve OTA'ya uygun cihaz sayisi (yuzdelik kohort secilmeden once). */
  @Prop({ default: 0 })
  eligibleDevices: number;

  /**
   * Otomatik durdurma esigi (%). Tamamlanan guncellemeler icinde hata orani bu degere
   * ulasirsa rollout durdurulur. Bos ise OTA_ROLLOUT_FAILURE_THRESHOLD_PERCENT kullanilir.
   */
  @Prop()
  failureThresholdPercent?: number;

  /** Hata orani esigi asildigi icin otomatik durduruldugu an. */
  @Prop()
  haltedAt?: Date;

  @Prop()
  haltReason?: string;

  /**
   * Geri donusun kuyruga alindigi an. Bir kez set edilir (kosullu guncelleme) — ayni
   * rollout icin geri donus iki kez acilmaz.
   */
  @Prop()
  rolledBackAt?: Date;

  @Prop({ type: String, enum: ROLLOUT_ROLLBACK_TRIGGER_VALUES })
  rollbackTrigger?: RolloutRollbackTrigger;

  /** Geri donus kaydi acilan cihaz sayisi. */
  @Prop()
  rollbackDeviceCount?: number;

  /** Uyumlu geri donus surumu bulunamayan / baska aktif guncellemesi olan cihazlar. */
  @Prop()
  rollbackSkippedCount?: number;

  createdAt?: Date;
  updatedAt?: Date;
}

export const FirmwareRolloutSchema = SchemaFactory.createForClass(FirmwareRollout);

// Zamani gelen planli rollout'larin bulunmasi
FirmwareRolloutSchema.index({ status: 1, scheduleType: 1, scheduledAt: 1 });
// Firmware detayindaki rollout listesi
FirmwareRolloutSchema.index({ firmwareId: 1, createdAt: -1 });
// Tum rollout'lar listesi (en yeni once)
FirmwareRolloutSchema.index({ createdAt: -1 });
