import { BadRequestException, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Connection, Model } from 'mongoose';
import { createHash, randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { I18nService } from 'nestjs-i18n';
import {
  AccountType,
  RESET_PASSWORD_PATHS,
  RESET_PASSWORD_TOKEN_PARAM,
  type AuthSession,
} from '@repo/types';
import { User, UserDocument } from './user.schema';
import {
  PasswordResetToken,
  PasswordResetTokenDocument,
} from './schemas/password-reset-token.schema';
import { RefreshTokenService } from './refresh-token.service';
import { BCRYPT_ROUNDS } from './password.util';
import { MAIL_MESSAGES, MESSAGES } from '../../common/messages';
import { runInTransaction } from '../../common/database/transaction.helper';
import { MailNotConfiguredError, MailService } from '../mail/mail.service';
import { renderMailHtml, renderMailText, type MailLayoutInput } from '../mail/mail-layout';

const MINUTE_MS = 60_000;
const DEFAULT_TTL_MINUTES = 60;
/** Aynı hesaba bu süre içinde ikinci bağlantı gönderilmez (posta kutusu bombalama engeli). */
const REQUEST_COOLDOWN_MS = MINUTE_MS;
const DEFAULT_WEB_APP_URL = 'http://localhost:5173';
const DEFAULT_ADMIN_APP_URL = 'http://localhost:5174';
const DEFAULT_MAIL_LANG = 'tr';

/** Hesap türüne göre sıfırlama sayfasının bulunduğu panel oturumu. */
function resetSessionFor(accountType: AccountType | undefined): AuthSession {
  if (accountType === AccountType.Admin) return 'admin';
  if (accountType === AccountType.Company) return 'partner';
  return 'user';
}

/**
 * "Şifremi unuttum" akışı — bireysel, partner (company) ve admin hesaplarının tümü için.
 * Token tek kullanımlıktır, yalnızca sha256 hash'i saklanır, süresi `PASSWORD_RESET_TOKEN_TTL_MINUTES`
 * ile sınırlıdır; şifre sıfırlanınca kullanıcının tüm oturumları kapanır.
 */
@Injectable()
export class PasswordResetService implements OnModuleInit {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(PasswordResetToken.name)
    private readonly resetTokenModel: Model<PasswordResetTokenDocument>,
    @InjectConnection() private readonly connection: Connection,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly mail: MailService,
    private readonly i18n: I18nService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    // Production'da varsayılan localhost adresleri kullanıcıya çalışmayan bağlantı gönderir.
    if (this.isProduction()) {
      for (const key of ['WEB_APP_URL', 'ADMIN_APP_URL']) {
        if (!this.config.get<string>(key)) {
          this.logger.warn(`${key} tanımlı değil — şifre sıfırlama bağlantıları localhost'a işaret eder`);
        }
      }
    }
  }

  /**
   * Sıfırlama bağlantısı üretip e-postayla gönderir. Hesap yoksa/pasifse sessizce döner —
   * çağıran her durumda aynı yanıtı verir (hesap varlığı sızdırılmaz).
   */
  async requestReset(email: string, lang?: string): Promise<void> {
    const user = await this.userModel.findOne({ email: email.toLowerCase() });
    if (!user || user.isActive === false) return;

    const recent = await this.resetTokenModel.exists({
      userId: user._id,
      createdAt: { $gt: new Date(Date.now() - REQUEST_COOLDOWN_MS) },
    });
    if (recent) return;

    const rawToken = randomBytes(32).toString('hex');
    // Yalnızca en son gönderilen bağlantı geçerli kalır
    await this.resetTokenModel.deleteMany({ userId: user._id });
    await this.resetTokenModel.create({
      userId: user._id,
      tokenHash: this.hash(rawToken),
      expiresAt: new Date(Date.now() + this.ttlMinutes() * MINUTE_MS),
    });

    // Gönderim beklenmez: SMTP gecikmesi yanıt süresinden hesabın varlığını sızdırmasın.
    void this.deliver(user, this.buildResetLink(user, rawToken), lang || DEFAULT_MAIL_LANG);
  }

  /**
   * Token'ı atomik olarak tüketir, yeni parolayı yazar, kullanıcının tüm refresh token'larını
   * iptal eder ve `passwordChangedAt` ile eski access token'ları geçersiz kılar.
   */
  async resetPassword(rawToken: string, newPassword: string): Promise<void> {
    const tokenHash = this.hash(rawToken);
    const invalid = () => new BadRequestException(MESSAGES.auth.error.invalidResetToken);

    // Geçersiz token için bcrypt maliyetine girmeden erken çıkış
    const pending = await this.resetTokenModel.exists({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });
    if (!pending) throw invalid();

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    const done = await runInTransaction(this.connection, async (session) => {
      const now = new Date();
      // Atomik sahiplenme: aynı bağlantıyla eş zamanlı gelen ikinci istek burada null alır
      const record = await this.resetTokenModel.findOneAndUpdate(
        { tokenHash, usedAt: null, expiresAt: { $gt: now } },
        { usedAt: now },
        { session },
      );
      if (!record) return false;

      const user = await this.userModel.findById(record.userId).session(session);
      if (!user || user.isActive === false) return false;

      // Saniyeye yuvarlanır: JWT `iat` saniye cinsindendir (JwtStrategy karşılaştırması)
      const passwordChangedAt = new Date(Math.floor(now.getTime() / 1000) * 1000);
      await this.userModel.updateOne(
        { _id: user._id },
        { passwordHash, passwordChangedAt },
        { session },
      );
      await this.refreshTokenService.revokeAllForUser(String(user._id), session);
      // Aynı kullanıcının bekleyen diğer bağlantıları da kullanılamaz
      await this.resetTokenModel.updateMany(
        { userId: user._id, usedAt: null },
        { usedAt: now },
        { session },
      );
      return true;
    });

    if (!done) throw invalid();
  }

  /** E-postadaki bağlantı: `<panel adresi><sıfırlama yolu>?token=<ham token>`. */
  buildResetLink(user: Pick<UserDocument, 'accountType'>, rawToken: string): string {
    const session = resetSessionFor(user.accountType);
    const base =
      session === 'admin'
        ? this.config.get<string>('ADMIN_APP_URL') || DEFAULT_ADMIN_APP_URL
        : this.config.get<string>('WEB_APP_URL') || DEFAULT_WEB_APP_URL;
    const query = new URLSearchParams({ [RESET_PASSWORD_TOKEN_PARAM]: rawToken });
    return `${base.replace(/\/+$/, '')}${RESET_PASSWORD_PATHS[session]}?${query.toString()}`;
  }

  private async deliver(user: UserDocument, link: string, lang: string): Promise<void> {
    try {
      const t = (key: string, args?: Record<string, unknown>) =>
        String(this.i18n.t(key, { lang, args }));
      const layout: MailLayoutInput = {
        lang,
        paragraphs: [
          t(MAIL_MESSAGES.greeting, { name: user.firstName }),
          t(MAIL_MESSAGES.passwordReset.intro),
        ],
        action: {
          label: t(MAIL_MESSAGES.passwordReset.action),
          url: link,
          hint: t(MAIL_MESSAGES.passwordReset.linkHint),
        },
        after: [
          t(MAIL_MESSAGES.passwordReset.expiry, { minutes: this.ttlMinutes() }),
          t(MAIL_MESSAGES.passwordReset.ignore),
        ],
        footer: t(MAIL_MESSAGES.footer),
      };

      await this.mail.send({
        to: user.email,
        subject: t(MAIL_MESSAGES.passwordReset.subject),
        text: renderMailText(layout),
        html: renderMailHtml(layout),
      });
    } catch (error) {
      if (error instanceof MailNotConfiguredError) {
        this.logger.warn(
          'SMTP yapılandırılmamış — şifre sıfırlama e-postası gönderilemedi (Admin → Sistem Ayarları → E-posta / SMTP)',
        );
        // Geliştirmede SMTP olmadan akışı deneyebilmek için bağlantı loglanır (production'da asla)
        if (!this.isProduction()) {
          this.logger.warn(`[development] ${user.email} için sıfırlama bağlantısı: ${link}`);
        }
        return;
      }
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Şifre sıfırlama e-postası gönderilemedi (kullanıcı ${String(user._id)}): ${reason}`);
    }
  }

  private ttlMinutes(): number {
    const minutes = Number(this.config.get<string>('PASSWORD_RESET_TOKEN_TTL_MINUTES'));
    return Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_TTL_MINUTES;
  }

  private isProduction(): boolean {
    return this.config.get<string>('NODE_ENV') === 'production';
  }

  private hash(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }
}
