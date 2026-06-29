import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SmtpSettingsDocument = SmtpSettings & Document;

@Schema({ timestamps: true })
export class SmtpSettings {
  @Prop({ default: '' })
  host: string;

  @Prop({ default: 587 })
  port: number;

  @Prop({ default: true })
  secure: boolean;

  @Prop({ default: '' })
  user: string;

  @Prop({ default: '' })
  password: string;

  @Prop({ default: '' })
  fromAddress: string;

  @Prop({ default: '' })
  fromName: string;
}

export const SmtpSettingsSchema = SchemaFactory.createForClass(SmtpSettings);
