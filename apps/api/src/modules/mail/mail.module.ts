import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  SmtpSettings,
  SmtpSettingsSchema,
} from '../system-settings/schemas/smtp-settings.schema';
import { MailService } from './mail.service';

/**
 * Mail gönderimi. SMTP şeması doğrudan kaydedilir (SystemSettingsModule import edilmez):
 * system-settings → auth bağımlılığı olduğu için auth → mail → system-settings döngüye girerdi.
 */
@Module({
  imports: [MongooseModule.forFeature([{ name: SmtpSettings.name, schema: SmtpSettingsSchema }])],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
