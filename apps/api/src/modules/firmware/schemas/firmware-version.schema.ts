import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import {
  DEFAULT_UPDATE_CHANNEL,
  UPDATE_CHANNEL_VALUES,
  type UpdateChannel,
} from './firmware-version.constants';

export type FirmwareVersionDocument = FirmwareVersion & Document;

@Schema({ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })
export class FirmwareVersion {
  @Prop({ required: true })
  version: string;

  /** Birincil donanim tipi — geriye donuk uyumluluk */
  @Prop({ required: true })
  hardwareType: string;

  /** Uyumlu donanim listesi (or. STM32F4 RevA, STM32F7) */
  @Prop({ type: [String], default: [] })
  supportedHardware: string[];

  @Prop()
  minimumBootloader?: string;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileSize: number;

  @Prop({ required: true })
  checksum: string;

  @Prop()
  releaseNote?: string;

  @Prop({ required: true })
  storageKey: string;

  @Prop({
    type: String,
    enum: UPDATE_CHANNEL_VALUES,
    default: DEFAULT_UPDATE_CHANNEL,
  })
  channel: UpdateChannel;
}

export const FirmwareVersionSchema = SchemaFactory.createForClass(FirmwareVersion);
FirmwareVersionSchema.index({ version: 1, hardwareType: 1 }, { unique: true });

FirmwareVersionSchema.virtual('description').get(function (this: FirmwareVersionDocument) {
  return this.releaseNote;
});
