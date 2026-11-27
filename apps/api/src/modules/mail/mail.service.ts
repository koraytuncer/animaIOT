import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createTransport } from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';
import { SmtpSettings, SmtpSettingsDocument } from '../system-settings/schemas/smtp-settings.schema';
import { SecretCryptoService } from '../../common/crypto/secret-crypto.service';

/** Doğrudan (implicit) TLS portu — diğer portlarda TLS, STARTTLS ile kurulur. */
const IMPLICIT_TLS_PORT = 465;
const CONNECTION_TIMEOUT_MS = 10_000;
const SOCKET_TIMEOUT_MS = 20_000;

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/** SMTP host veya gönderici adresi kaydedilmemiş — mail gönderilemez. */
export class MailNotConfiguredError extends Error {
  constructor() {
    super('SMTP is not configured');
    this.name = 'MailNotConfiguredError';
  }
}

type SmtpSnapshot = Pick<
  SmtpSettings,
  'host' | 'port' | 'secure' | 'user' | 'password' | 'fromAddress' | 'fromName'
>;

/**
 * Uygulama genelindeki tek mail göndericisi. SMTP ayarları her gönderimde veritabanından
 * (`smtpsettings`, admin → Sistem Ayarları) okunur; ayar değişikliği yeniden başlatma gerektirmez.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    @InjectModel(SmtpSettings.name)
    private readonly smtpSettingsModel: Model<SmtpSettingsDocument>,
    private readonly crypto: SecretCryptoService,
  ) {}

  /** Gönderim için asgari ayarlar (host + gönderici adresi) kayıtlı mı? */
  async isConfigured(): Promise<boolean> {
    return this.isUsable(await this.loadSettings());
  }

  /**
   * Maili gönderir. SMTP yapılandırılmamışsa `MailNotConfiguredError`; sunucu/kimlik hataları
   * olduğu gibi fırlatılır — çağıran, akışın kesilip kesilmeyeceğine kendisi karar verir.
   */
  async send(message: MailMessage): Promise<void> {
    const settings = await this.loadSettings();
    if (!this.isUsable(settings)) throw new MailNotConfiguredError();

    const transporter = createTransport(this.buildTransportOptions(settings));
    try {
      await transporter.sendMail({
        from: { name: settings.fromName || settings.fromAddress, address: settings.fromAddress },
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      });
    } finally {
      transporter.close();
    }
    this.logger.log(`Mail gönderildi: "${message.subject}"`);
  }

  /**
   * Admin formundaki "SSL/TLS" kutusu "şifreli bağlantı zorunlu" anlamındadır: 465'te doğrudan TLS,
   * diğer portlarda (587 vb.) STARTTLS zorunlu tutulur. Kapalıysa sunucu destekliyorsa STARTTLS
   * yine kullanılır ama zorunlu değildir. 465 her durumda doğrudan TLS'tir.
   */
  buildTransportOptions(settings: SmtpSnapshot): SMTPTransport.Options {
    const implicitTls = settings.port === IMPLICIT_TLS_PORT;
    const password = settings.password ? this.crypto.decrypt(settings.password) : '';
    return {
      host: settings.host,
      port: settings.port,
      secure: implicitTls,
      requireTLS: settings.secure && !implicitTls,
      auth: settings.user ? { user: settings.user, pass: password } : undefined,
      connectionTimeout: CONNECTION_TIMEOUT_MS,
      greetingTimeout: CONNECTION_TIMEOUT_MS,
      socketTimeout: SOCKET_TIMEOUT_MS,
    };
  }

  private async loadSettings(): Promise<SmtpSnapshot | null> {
    return this.smtpSettingsModel.findOne().lean<SmtpSnapshot>();
  }

  private isUsable(settings: SmtpSnapshot | null): settings is SmtpSnapshot {
    return Boolean(settings?.host?.trim() && settings.fromAddress?.trim());
  }
}
