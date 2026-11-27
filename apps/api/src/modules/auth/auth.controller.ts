import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request as HttpRequest, Response as HttpResponse } from 'express';
import { Throttle } from '@nestjs/throttler';
import { I18nLang } from 'nestjs-i18n';
import { AuthService } from './auth.service';
import { PasswordResetService } from './password-reset.service';
import { AuthCookieService } from './auth-cookie.service';
import {
  RegisterDto,
  LoginDto,
  UpdateProfileDto,
  RefreshTokenDto,
  LogoutDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './auth.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/messages';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import type { AuthenticatedRequest } from '../../common/types/auth.types';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authCookies: AuthCookieService,
    private readonly passwordReset: PasswordResetService,
  ) {}

  @Post('register')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.register)
  async register(
    @Body() dto: RegisterDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    return this.authCookies.deliver(req, res, await this.authService.register(dto));
  }

  @Post('login')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.login)
  async login(
    @Body() dto: LoginDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    return this.authCookies.deliver(req, res, await this.authService.login(dto));
  }

  /**
   * Refresh token rotation. Tarayıcı istemcileri (x-auth-session başlığı) token'ı httpOnly
   * cookie'den gönderir ve yenisini yine cookie'de alır; mobil/API istemcileri gövdede taşır.
   */
  @Post('refresh')
  @Public()
  // Cookie modunda her sayfa yüklemesi/sekme bir yenileme yapar — sınır buna göre geniş tutulur.
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.tokenRefreshed)
  async refresh(
    @Body() dto: RefreshTokenDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const session = this.authCookies.resolveSession(req);
    if (!session) {
      if (!dto.refresh_token) {
        throw new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken);
      }
      return this.authService.refresh(dto.refresh_token);
    }

    this.authCookies.assertTrustedOrigin(req);
    const token = this.authCookies.readRefreshToken(req, session);
    if (!token) throw new UnauthorizedException(MESSAGES.auth.error.invalidRefreshToken);
    try {
      return this.authCookies.deliver(req, res, await this.authService.refresh(token));
    } catch (error) {
      // Geçersiz/yeniden kullanılmış token: tarayıcıdaki cookie de silinir.
      if (error instanceof UnauthorizedException) this.authCookies.clearRefreshToken(res, session);
      throw error;
    }
  }

  /**
   * Çıkış: refresh token'a sahip olmak onu iptal etmeye yeterlidir (access token süresi dolmuş
   * olsa da çıkış yapılabilsin diye JWT gerekmez). Cookie modunda cookie de silinir.
   */
  @Post('logout')
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.logout)
  async logout(
    @Body() dto: LogoutDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const session = this.authCookies.resolveSession(req);
    if (session) this.authCookies.assertTrustedOrigin(req);
    const token = session ? this.authCookies.readRefreshToken(req, session) : dto.refresh_token;
    if (token) await this.authService.logout(token);
    if (session) this.authCookies.clearRefreshToken(res, session);
  }

  /**
   * Parola değişimi — bireysel, partner (company) ve admin kullanıcıların tümü kullanır.
   * Tüm oturumlar kapatılır; yanıtta çağıran istemci için yeni token çifti döner.
   */
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.passwordChanged)
  async changePassword(
    @Request() req: AuthenticatedRequest & HttpRequest,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const tokens = await this.authService.changePassword(req.user.userId, dto);
    return this.authCookies.deliver(req, res, tokens);
  }

  /**
   * Şifre sıfırlama bağlantısı ister — tüm hesap türleri (bireysel, partner, admin) için.
   * Hesap olsun olmasın aynı yanıt döner; mail, isteğin diline (`x-lang`) göre hazırlanır.
   */
  @Post('forgot-password')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.passwordResetRequested)
  async forgotPassword(@Body() dto: ForgotPasswordDto, @I18nLang() lang: string) {
    await this.passwordReset.requestReset(dto.email, lang);
  }

  /** E-postadaki token ile yeni parola; tüm oturumlar kapanır, kullanıcı yeniden giriş yapar. */
  @Post('reset-password')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ResponseMessage(MESSAGES.auth.success.passwordReset)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.passwordReset.resetPassword(dto.token, dto.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Request() req: AuthenticatedRequest) {
    return this.authService.getProfile(req.user.userId);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage(MESSAGES.auth.success.profileUpdated)
  updateProfile(@Request() req: AuthenticatedRequest, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(req.user.userId, dto);
  }
}
