import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SystemSettings, SystemSettingsDocument } from './schemas/system-settings.schema';
import { SmtpSettings, SmtpSettingsDocument } from './schemas/smtp-settings.schema';
import { UpdateSystemSettingsDto, UpdateSmtpSettingsDto } from './admin-new.dto';

@Injectable()
export class AdminSettingsService {
  constructor(
    @InjectModel(SystemSettings.name)
    private systemSettingsModel: Model<SystemSettingsDocument>,
    @InjectModel(SmtpSettings.name)
    private smtpSettingsModel: Model<SmtpSettingsDocument>,
  ) {}

  /** Sistem ayarlarini getir (yoksa varsayilanlarla olustur). */
  async getSettings() {
    let settings = await this.systemSettingsModel.findOne();
    if (!settings) {
      settings = await this.systemSettingsModel.create({});
    }
    return settings;
  }

  /** Sistem ayarlarini guncelle (yoksa olustur). */
  async updateSettings(dto: UpdateSystemSettingsDto) {
    return this.systemSettingsModel.findOneAndUpdate(
      {},
      { $set: dto },
      { returnDocument: 'after', upsert: true },
    );
  }

  /** SMTP ayarlarini getir (sifre maskelenir). */
  async getSmtp() {
    let settings = await this.smtpSettingsModel.findOne();
    if (!settings) {
      settings = await this.smtpSettingsModel.create({});
    }

    // Sifre alanini maskele
    const result = settings.toObject();
    if (result.password) {
      result.password = '********';
    }
    return result;
  }

  /** SMTP ayarlarini guncelle (sifre bos gelirse mevcut sifre korunur). */
  async updateSmtp(dto: UpdateSmtpSettingsDto) {
    const updates: Record<string, unknown> = { ...dto };

    // Sifre gonderilmediyse mevcut sifreyi koru
    if (!dto.password) {
      delete updates.password;
    }

    return this.smtpSettingsModel.findOneAndUpdate(
      {},
      { $set: updates },
      { returnDocument: 'after', upsert: true },
    );
  }

  /** SMTP baglanti testi (placeholder — gercek test sonra eklenecek). */
  async testSmtp() {
    return { success: true, message: 'SMTP baglanti testi basarili (placeholder)' };
  }
}
