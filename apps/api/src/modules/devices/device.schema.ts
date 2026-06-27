import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  DeviceStatus,
  DEVICE_STATUS_VALUES,
  DeviceProtocol,
  DEVICE_PROTOCOL_VALUES,
  DeviceTargetType,
  DEVICE_TARGET_TYPE_VALUES,
  FirmwareMode,
  FIRMWARE_MODE_VALUES,
  UnassignReason,
  UNASSIGN_REASON_VALUES,
} from '@repo/types';

export type DeviceDocument = Device & Document;

/** Geriye dönük uyum: enum artık @repo/types'tan gelir. */
export { DeviceStatus } from '@repo/types';

/** Cihazın LoRa haberleşme parametreleri (protocol=lora ise anlamlı). */
export interface DeviceLoraConfig {
  gateway?: string;
  frequency?: number;
  spreadingFactor?: number;
}

@Schema({ timestamps: true })
export class Device {
  /**
   * Cihazın atandığı çiftlik (bireysel kullanıcı kanalı). Admin'in firma
   * kanalına eklediği registry cihazlarında boş olabilir.
   */
  @Prop({ type: Types.ObjectId, ref: 'Farm' })
  farmId?: Types.ObjectId;

  @Prop({ required: true, unique: true })
  deviceCode: string;

  @Prop({ unique: true, sparse: true })
  hardwareId?: string;

  @Prop()
  firmwareVersion: string;

  @Prop()
  lastSeenAt: Date;

  @Prop({ type: String, enum: DEVICE_STATUS_VALUES, default: DeviceStatus.Offline })
  status: DeviceStatus;

  // --- Dinamik config (yalnız admin set eder) ---

  /** Cihazın atandığı firma (kurumsal kanal). Bireysel cihazlarda boş. */
  @Prop({ type: Types.ObjectId, ref: 'Firma' })
  assignedToFirmId?: Types.ObjectId;

  /** Haberleşme protokolü. */
  @Prop({ type: String, enum: DEVICE_PROTOCOL_VALUES, default: DeviceProtocol.Http })
  protocol: DeviceProtocol;

  /** Telemetri hedef tipi. */
  @Prop({ type: String, enum: DEVICE_TARGET_TYPE_VALUES, default: DeviceTargetType.Http })
  targetType: DeviceTargetType;

  /** Telemetri hedef adresi (firma webhook veya bizim sunucu). */
  @Prop()
  targetEndpoint?: string;

  /** Firmware güncelleme modu. */
  @Prop({ type: String, enum: FIRMWARE_MODE_VALUES, default: FirmwareMode.Manual })
  firmwareMode: FirmwareMode;

  /** OTA aktif mi (firmwareMode=ota ile birlikte). */
  @Prop({ default: false })
  otaEnabled: boolean;

  /** Telemetri gönderim aralığı (saniye). */
  @Prop({ default: 3600 })
  intervalSec: number;

  /** LoRa parametreleri. */
  @Prop({ type: Object })
  lora?: DeviceLoraConfig;

  /** Bağlı olduğu konfigürasyon profili. */
  @Prop({ type: Types.ObjectId, ref: 'ConfigProfile' })
  configProfileId?: Types.ObjectId;

  /** Atama kaldırıldığında belirtilen neden (firma kanalı). */
  @Prop({ type: String, enum: UNASSIGN_REASON_VALUES })
  unassignReason?: UnassignReason;

  /** Atamanın kaldırıldığı tarih. */
  @Prop()
  unassignedAt?: Date;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
