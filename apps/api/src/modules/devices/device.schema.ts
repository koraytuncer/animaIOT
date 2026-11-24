import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  DeviceStatus,
  DEVICE_STATUS_VALUES,
  DeviceProtocol,
  DEVICE_PROTOCOL_VALUES,
  DeviceTargetType,
  DEVICE_TARGET_TYPE_VALUES,
  UpdatePolicy,
  UPDATE_POLICY_VALUES,
  UpdateChannel,
  UPDATE_CHANNEL_VALUES,
  ConfigSource,
  CONFIG_SOURCE_VALUES,
  UnassignReason,
  UNASSIGN_REASON_VALUES,
} from '@repo/types';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../common/database/soft-delete.plugin';

export type DeviceDocument = Device & SoftDeleteFields & Document;

export { DeviceStatus } from '@repo/types';

export interface DeviceLoraConfig {
  gateway?: string;
  frequency?: number;
  spreadingFactor?: number;
}

export interface DeviceMqttConfig {
  host?: string;
  port?: number;
  topic?: string;
  username?: string;
  password?: string;
  qos?: number;
}

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class Device {
  @Prop({ type: Types.ObjectId, ref: 'Farm', index: true })
  farmId?: Types.ObjectId;

  @Prop({ required: true })
  deviceCode: string;

  @Prop()
  hardwareId?: string;

  /**
   * OTA/telemetri isteklerinde cihaz kimligini dogrulamak icin kullanilan paylasilan sir (SHA-256 hash).
   * select:false — hicbir sorguda varsayilan olarak donmez; dogrulama icin `.select('+deviceSecret')` gerekir.
   */
  @Prop({ select: false })
  deviceSecret?: string;

  /** Ciftci claim icin kisa aktivasyon kodu (SHA-256 hash). select:false — bkz. deviceSecret. */
  @Prop({ select: false })
  pairingCode?: string;

  @Prop()
  hardwareType?: string;

  @Prop()
  bootloaderVersion?: string;

  @Prop()
  currentFirmwareVersion?: string;

  @Prop({ type: Types.ObjectId, ref: 'FirmwareVersion' })
  currentFirmwareId?: Types.ObjectId;

  @Prop()
  lastSeenAt?: Date;

  @Prop({ type: String, enum: DEVICE_STATUS_VALUES, default: DeviceStatus.Offline })
  status: DeviceStatus;

  @Prop({ type: Types.ObjectId, ref: 'Partner' })
  assignedToPartnerId?: Types.ObjectId;

  // --- Calisma konfigurasyonu ---

  @Prop({ type: String, enum: DEVICE_PROTOCOL_VALUES, default: DeviceProtocol.Http })
  protocol: DeviceProtocol;

  @Prop({ type: String, enum: DEVICE_TARGET_TYPE_VALUES, default: DeviceTargetType.Http })
  targetType: DeviceTargetType;

  @Prop()
  targetEndpoint?: string;

  @Prop({ default: 3600 })
  intervalSec: number;

  @Prop({ type: Object })
  lora?: DeviceLoraConfig;

  @Prop({ type: Object })
  mqtt?: DeviceMqttConfig;

  @Prop({ type: Object })
  payload?: Record<string, unknown>;

  @Prop()
  retry?: number;

  @Prop()
  timeoutSec?: number;

  /** profile = canli profil, snapshot = kopyalanmis ayarlar, manual = elle girilmis */
  @Prop({ type: String, enum: CONFIG_SOURCE_VALUES, default: ConfigSource.Manual })
  configSource: ConfigSource;

  @Prop({ type: Types.ObjectId, ref: 'ConfigProfile' })
  configProfileId?: Types.ObjectId;

  // --- OTA politikasi (tek enum) ---

  @Prop({ type: String, enum: UPDATE_POLICY_VALUES, default: UpdatePolicy.Manual })
  updatePolicy: UpdatePolicy;

  @Prop({ type: String, enum: UPDATE_CHANNEL_VALUES, default: UpdateChannel.Stable })
  updateChannel: UpdateChannel;

  @Prop({ type: String, enum: UNASSIGN_REASON_VALUES })
  unassignReason?: UnassignReason;

  @Prop()
  unassignedAt?: Date;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
DeviceSchema.plugin(softDeletePlugin);

// Partner bazli, duruma gore cihaz listeleme (online/offline filtreleri)
// — assignedToPartnerId prefix'i tekil sorgulari da karsilar.
DeviceSchema.index({ assignedToPartnerId: 1, status: 1 });

// Offline izleme servisi: online cihazları son görülme zamanına göre tarar
DeviceSchema.index({ status: 1, lastSeenAt: 1 });

// deviceCode/hardwareId benzersizligi yalnizca silinmemis kayitlar arasinda
DeviceSchema.index(
  { deviceCode: 1 },
  { unique: true, partialFilterExpression: { deletedAt: null }, name: 'deviceCode_active_unique' },
);
DeviceSchema.index(
  { hardwareId: 1 },
  {
    unique: true,
    // sparse davranisi: yalnizca hardwareId'si olan ve silinmemis kayitlar
    partialFilterExpression: { hardwareId: { $type: 'string' }, deletedAt: null },
    name: 'hardwareId_active_unique',
  },
);

DeviceSchema.virtual('firmwareVersion').get(function (this: DeviceDocument) {
  return this.currentFirmwareVersion;
});

/** Geriye donuk: manual/disabled -> manual, ota -> ota */
DeviceSchema.virtual('firmwareMode').get(function (this: DeviceDocument) {
  return this.updatePolicy === UpdatePolicy.Ota ? 'ota' : 'manual';
});

/** Geriye donuk boolean — yeni kod updatePolicy kullanmali */
DeviceSchema.virtual('otaEnabled').get(function (this: DeviceDocument) {
  return this.updatePolicy === UpdatePolicy.Ota;
});
