import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FirmwareDocument = Firmware & Document;

@Schema({ timestamps: true })
export class Firmware {
  @Prop({ required: true })
  version: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  sha256: string;

  @Prop({ default: true })
  active: boolean;
}

export const FirmwareSchema = SchemaFactory.createForClass(Firmware);
