import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  TELEMETRY_GRANULARITY,
  TELEMETRY_META_FIELD,
  TELEMETRY_RETENTION_SECONDS,
  TELEMETRY_TIME_FIELD,
} from './telemetry.constants';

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

// MongoDB Time Series koleksiyonu — append-only sensor verisi icin optimize.
// metaField=deviceId, timeField=timestamp; expireAfterSeconds ile otomatik retention.
@Schema({
  timeseries: {
    timeField: TELEMETRY_TIME_FIELD,
    metaField: TELEMETRY_META_FIELD,
    granularity: TELEMETRY_GRANULARITY,
  },
  expireAfterSeconds: TELEMETRY_RETENTION_SECONDS,
})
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
