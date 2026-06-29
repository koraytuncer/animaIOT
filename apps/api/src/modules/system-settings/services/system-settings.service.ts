import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SystemSettings, SystemSettingsDocument } from '../schemas/system-settings.schema';
import { SmtpSettings, SmtpSettingsDocument } from '../schemas/smtp-settings.schema';
import { UpdateSystemSettingsDto, UpdateSmtpSettingsDto } from '../dto/system-settings.dto';

@Injectable()
export class SystemSettingsService {
  constructor(
    @InjectModel(SystemSettings.name)
    private systemSettingsModel: Model<SystemSettingsDocument>,
    @InjectModel(SmtpSettings.name)
    private smtpSettingsModel: Model<SmtpSettingsDocument>,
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

    const result = settings.toObject();
    if (result.password) {
      result.password = '********';
    }
    return result;
  }

  async updateSmtp(dto: UpdateSmtpSettingsDto) {
    const updates: Record<string, unknown> = { ...dto };

    if (!dto.password) {
      delete updates.password;
    }

    return this.smtpSettingsModel.findOneAndUpdate(
      {},
      { $set: updates },
      { returnDocument: 'after', upsert: true },
    );
  }

  async testSmtp() {
    return { success: true, message: 'SMTP baglanti testi basarili (placeholder)' };
  }
}
