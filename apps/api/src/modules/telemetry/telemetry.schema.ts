import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TelemetryDocument = Telemetry & Document;

@Schema()
export class TelemetryMetrics {
  @Prop() batteryLevel: number;
  @Prop() animalActivity: number;
  @Prop() bodyTemperature: number;
  @Prop() heartRate: number;
  @Prop() bloodOxygenLevel: number;
  @Prop() ruminationActivity: number;
  @Prop() coverOpen: boolean;
  @Prop() signalStrength?: number;
}

@Schema()
export class TelemetryDeviceInfo {
  @Prop() ip: string;
  @Prop() wifiVersion: string;
  @Prop() ssid: string;
}

@Schema()
export class Telemetry {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Device' })
  deviceId: Types.ObjectId;

  @Prop({ required: true })
  timestamp: Date;

  @Prop({ type: Object })
  metrics: TelemetryMetrics;

  @Prop({ type: Object })
  deviceInfo: TelemetryDeviceInfo;
}

export const TelemetrySchema = SchemaFactory.createForClass(Telemetry);
TelemetrySchema.index({ deviceId: 1, timestamp: -1 });
