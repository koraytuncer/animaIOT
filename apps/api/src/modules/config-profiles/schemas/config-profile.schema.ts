import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import {
  DeviceProtocol,
  DeviceTargetType,
  UpdatePolicy,
  UpdateChannel,
  UPDATE_POLICY_VALUES,
  UPDATE_CHANNEL_VALUES,
} from '@repo/types';
import {
  softDeletePlugin,
  type SoftDeleteFields,
} from '../../../common/database/soft-delete.plugin';

export type ConfigProfileDocument = ConfigProfile & SoftDeleteFields & Document;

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

  @Prop({ type: String, enum: UPDATE_POLICY_VALUES, default: UpdatePolicy.Manual })
  updatePolicy: UpdatePolicy;

  @Prop({ type: String, enum: UPDATE_CHANNEL_VALUES, default: UpdateChannel.Stable })
  updateChannel: UpdateChannel;
}

export const ConfigProfileSchema = SchemaFactory.createForClass(ConfigProfile);
ConfigProfileSchema.plugin(softDeletePlugin);
