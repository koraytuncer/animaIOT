import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SystemSettingsDocument = SystemSettings & Document;

@Schema({ timestamps: true })
export class SystemSettings {
  @Prop({ default: 3600 })
  defaultIntervalSec: number;

  @Prop({
    type: Object,
    default: { temperatureMin: -10, temperatureMax: 45, humidityMin: 20, humidityMax: 80, batteryMin: 15 },
  })
  alarmThresholds: {
    temperatureMin: number;
    temperatureMax: number;
    humidityMin: number;
    humidityMax: number;
    batteryMin: number;
  };

  @Prop({ default: false })
  maintenanceMode: boolean;

  @Prop({ default: 100 })
  maxDevicesPerFirm: number;

  @Prop({ default: 60 })
  sessionTimeoutMinutes: number;
}

export const SystemSettingsSchema = SchemaFactory.createForClass(SystemSettings);
