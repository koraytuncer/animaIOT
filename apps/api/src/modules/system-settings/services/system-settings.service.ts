import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SystemSettings, SystemSettingsDocument } from '../schemas/system-settings.schema';
import { SmtpSettings, SmtpSettingsDocument } from '../schemas/smtp-settings.schema';
import { UpdateSystemSettingsDto, UpdateSmtpSettingsDto } from '../dto/system-settings.dto';
import { SecretCryptoService } from '../../../common/crypto/secret-crypto.service';

const SMTP_PASSWORD_MASK = '********';

@Injectable()
export class SystemSettingsService {
  constructor(
    @InjectModel(SystemSettings.name)
    private systemSettingsModel: Model<SystemSettingsDocument>,
    @InjectModel(SmtpSettings.name)
    private smtpSettingsModel: Model<SmtpSettingsDocument>,
    private readonly crypto: SecretCryptoService,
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

  async testSmtp() {
    return { success: true, message: 'SMTP baglanti testi basarili (placeholder)' };
  }
}
