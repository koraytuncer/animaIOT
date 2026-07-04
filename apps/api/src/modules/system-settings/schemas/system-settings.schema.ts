import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SystemSettingsDocument = SystemSettings & Document;

@Schema({ timestamps: true })
export class SystemSettings {
  @Prop({ default: 3600 })
  defaultIntervalSec: number;

  @Prop({ default: false })
  maintenanceMode: boolean;

  @Prop({ default: 100 })
  maxDevicesPerPartner: number;

  @Prop({ default: 60 })
  sessionTimeoutMinutes: number;
}

export const SystemSettingsSchema = SchemaFactory.createForClass(SystemSettings);
