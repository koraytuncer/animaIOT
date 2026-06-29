import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DeviceProtocol, DeviceTargetType } from '@repo/types';

export type ConfigProfileDocument = ConfigProfile & Document;

/** Yalnizca cihazin calisirken kullandigi konfigurasyon sablonu. OTA alani icermez. */
@Schema({ timestamps: true })
export class ConfigProfile {
  @Prop({ required: true })
  profileName: string;

  @Prop()
  description?: string;

  @Prop({ type: String, required: true })
  protocol: DeviceProtocol;

  @Prop({ type: String, required: true })
  targetType: DeviceTargetType;

  @Prop()
  targetEndpoint?: string;

  @Prop({ required: true })
  intervalSec: number;

  @Prop({ type: Object })
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };

  @Prop({ type: Object })
  mqtt?: {
    host?: string;
    port?: number;
    topic?: string;
    username?: string;
    password?: string;
    qos?: number;
  };

  @Prop({ type: Object })
  payload?: Record<string, unknown>;

  @Prop()
  retry?: number;

  @Prop()
  timeoutSec?: number;

  @Prop({ type: String, enum: ['disabled', 'manual', 'ota', 'force_ota'], default: 'manual' })
  updatePolicy: string;

  @Prop({ type: String, enum: ['stable', 'beta', 'dev'], default: 'stable' })
  updateChannel: string;
}

export const ConfigProfileSchema = SchemaFactory.createForClass(ConfigProfile);
