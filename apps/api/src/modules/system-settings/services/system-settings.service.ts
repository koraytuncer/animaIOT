import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { I18nService } from 'nestjs-i18n';
import { SystemSettings, SystemSettingsDocument } from '../schemas/system-settings.schema';
import { SmtpSettings, SmtpSettingsDocument } from '../schemas/smtp-settings.schema';
import { UpdateSystemSettingsDto, UpdateSmtpSettingsDto } from '../dto/system-settings.dto';
import { SecretCryptoService } from '../../../common/crypto/secret-crypto.service';
import { MAIL_MESSAGES, MESSAGES } from '../../../common/messages';
import { MailNotConfiguredError, MailService } from '../../mail/mail.service';
import { renderMailHtml, renderMailText } from '../../mail/mail-layout';

const SMTP_PASSWORD_MASK = '********';

@Injectable()
export class SystemSettingsService {
  private readonly logger = new Logger(SystemSettingsService.name);

  constructor(
    @InjectModel(SystemSettings.name)
    private systemSettingsModel: Model<SystemSettingsDocument>,
    @InjectModel(SmtpSettings.name)
    private smtpSettingsModel: Model<SmtpSettingsDocument>,
    private readonly crypto: SecretCryptoService,
    private readonly mail: MailService,
    private readonly i18n: I18nService,
  ) {}

  async getSettings() {
    let settings = await this.systemSettingsModel.findOne();
    if (!settings) {
      settings = await this.systemSettingsModel.create({});
    }
    return settings;
  }

  async updateSettings(dto: UpdateSystemSettingsDto) {
    return this.systemSettingsModel.findOneAndUpdate(
      {},
      { $set: dto },
      { returnDocument: 'after', upsert: true },
    );
  }

  async getSmtp() {
    let settings = await this.smtpSettingsModel.findOne();
    if (!settings) {
      settings = await this.smtpSettingsModel.create({});
    }

    return this.maskSmtp(settings);
  }

  async updateSmtp(dto: UpdateSmtpSettingsDto) {
    const updates: Record<string, unknown> = { ...dto };

    // Bos parola veya istemcinin geri yolladigi maske mevcut parolayi korur
    if (!dto.password || dto.password === SMTP_PASSWORD_MASK) {
      delete updates.password;
    } else {
      // Parola duz metin saklanmaz — AES-256-GCM ile sifrelenir
      updates.password = this.crypto.encrypt(dto.password);
    }

    const settings = await this.smtpSettingsModel.findOneAndUpdate(
      {},
      { $set: updates },
      { returnDocument: 'after', upsert: true },
    );
    return settings ? this.maskSmtp(settings) : settings;
  }

  /**
   * Mail gonderimi icin cozulmus SMTP parolasi (yalnizca sunucu ici kullanim).
   * Eski duz metin kayitlar oldugu gibi doner (decrypt legacy degeri gecirir).
   */
  async getSmtpPassword(): Promise<string | undefined> {
    const settings = await this.smtpSettingsModel.findOne();
    return settings?.password ? this.crypto.decrypt(settings.password) : undefined;
  }

  /** SMTP parolasi hicbir yanitta donmez — yalnizca maske. */
  private maskSmtp(settings: SmtpSettingsDocument) {
    const result = settings.toObject();
    if (result.password) {
      result.password = SMTP_PASSWORD_MASK;
    }
    return result;
  }

  /**
   * Kayıtlı SMTP ayarlarıyla isteği yapan adminin adresine test maili gönderir.
   * Formda kaydedilmemiş değişiklikler test edilmez — önce kaydetmek gerekir.
   */
  async testSmtp(to: string, lang: string): Promise<void> {
    const t = (key: string) => String(this.i18n.t(key, { lang }));
    const layout = {
      lang,
      paragraphs: [t(MAIL_MESSAGES.smtpTest.body)],
      footer: t(MAIL_MESSAGES.footer),
    };

    try {
      await this.mail.send({
        to,
        subject: t(MAIL_MESSAGES.smtpTest.subject),
        text: renderMailText(layout),
        html: renderMailHtml(layout),
      });
    } catch (error) {
      if (error instanceof MailNotConfiguredError) {
        throw new BadRequestException(MESSAGES.admin.settings.error.smtpNotConfigured);
      }
      // Sunucu yanıtı yalnızca loglanır; istemciye genel mesaj döner
      this.logger.warn(`SMTP testi başarısız: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException(MESSAGES.admin.settings.error.smtpTestFailed);
    }
  }
}
