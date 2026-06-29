import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FirmwareVersionDocument = FirmwareVersion & Document;

@Schema({ timestamps: true })
export class FirmwareVersion {
  @Prop({ required: true })
  version: string;

  @Prop({ required: true })
  hardwareType: string;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileSize: number;

  @Prop({ required: true })
  checksum: string;

  @Prop()
  description?: string;

  /** Diskteki göreli dosya yolu (storage root altında). */
  @Prop({ required: true })
  storageKey: string;
}

export const FirmwareVersionSchema = SchemaFactory.createForClass(FirmwareVersion);
FirmwareVersionSchema.index({ version: 1, hardwareType: 1 }, { unique: true });
