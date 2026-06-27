import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DeviceProtocol, DeviceTargetType, FirmwareMode } from '@repo/types';

export type ConfigProfileDocument = ConfigProfile & Document;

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

  @Prop({ type: String, required: true })
  firmwareMode: FirmwareMode;

  @Prop({ required: true })
  otaEnabled: boolean;

  @Prop({ type: Object })
  lora?: {
    gateway?: string;
    frequency?: number;
    spreadingFactor?: number;
  };
}

export const ConfigProfileSchema = SchemaFactory.createForClass(ConfigProfile);
