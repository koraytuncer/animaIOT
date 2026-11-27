import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Interval } from '@nestjs/schedule';
import { Model, Types } from 'mongoose';
import { createHmac } from 'crypto';
import * as http from 'http';
import * as https from 'https';
import type { LookupFunction } from 'net';
import { ConfigService } from '@nestjs/config';
import { MESSAGES } from '../../../common/messages';
import { Webhook, WebhookDocument } from '../schemas/webhook.schema';
import { WebhookDelivery, WebhookDeliveryDocument } from '../schemas/webhook-delivery.schema';
import { Partner, PartnerDocument } from '../../partners/partner.schema';
import { PartnerCredentialsService } from '../../partners/services/partner-credentials.service';
import {
  parseWebhookUrl,
  resolveWebhookTarget,
  UnsafeWebhookUrlError,
  type ResolvedWebhookTarget,
  type WebhookUrlPolicy,
} from '../utils/webhook-url-guard';

/** Yanit govdesinden okunacak en fazla bayt — dusmanca uc nokta bellegi tuketemesin. */
const MAX_RESPONSE_BYTES = 64 * 1024;
/** Kayda yazilan yanit govdesi uzunlugu. */
const STORED_RESPONSE_CHARS = 1000;
const MAX_BACKOFF_MS = 60 * 60 * 1000;
/** Bellekte bekleyen anlik gonderim siniri; asilirsa gonderim periyodik ise birakilir. */
const MAX_QUEUED_SENDS = 1000;
const RETRY_JOB_INTERVAL_MS = 15_000;
const RETRY_JOB_BATCH = 50;

interface SendContext {
  url: string;
  secret: string;
  event: string;
  rawBody: string;
}

interface SendResult {
  status: number;
  body: string;
  duration: number;
}

/** Deneme sayisina gore ustel bekleme (+/- %20 jitter), ust sinirli. */
export function computeWebhookBackoffMs(
  attempt: number,
  baseDelayMs: number,
  random: () => number = Math.random,
): number {
  const exponential = baseDelayMs * 2 ** Math.max(0, attempt - 1);
  const capped = Math.min(exponential, MAX_BACKOFF_MS);
  const jitter = 0.8 + random() * 0.4;
  return Math.round(capped * jitter);
}

@Injectable()
export class WebhookDispatcherService {
  private readonly logger = new Logger(WebhookDispatcherService.name);
  private activeSends = 0;
  private readonly sendQueue: Array<() => void> = [];
  private retryJobRunning = false;

  constructor(
    @InjectModel(Webhook.name) private readonly webhookModel: Model<WebhookDocument>,
    @InjectModel(WebhookDelivery.name) private readonly webhookDeliveryModel: Model<WebhookDeliveryDocument>,
    @InjectModel(Partner.name) private readonly partnerModel: Model<PartnerDocument>,
    private readonly partnerCredentials: PartnerCredentialsService,
    private readonly config: ConfigService,
  ) {}

  // ---------------------------------------------------------------------------
  // Ayarlar
  // ---------------------------------------------------------------------------

  private numberSetting(key: string, fallback: number): number {
    const value = Number(this.config.get<string>(key, String(fallback)));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  }

  private get timeoutMs() {
    return this.numberSetting('WEBHOOK_TIMEOUT_MS', 10_000);
  }
  private get retryBaseDelayMs() {
    return this.numberSetting('WEBHOOK_RETRY_DELAY_MS', 30_000);
  }
  private get maxAttempts() {
    return this.numberSetting('WEBHOOK_MAX_ATTEMPTS', 5);
  }
  private get maxConcurrency() {
    return this.numberSetting('WEBHOOK_MAX_CONCURRENCY', 10);
  }
  /** Gonderim kilidi: timeout'tan uzun olmali ki ayni teslimati iki instance ayni anda gondermesin. */
  private get lockMs() {
    return this.timeoutMs + 30_000;
  }

  /**
   * Hedef adres politikasi. Production'da yalnizca https + genel adresler;
   * gelistirmede localhost dinleyicileri (simulator webhook-listen) calisabilsin diye gevsek.
   * WEBHOOK_ALLOW_HTTP / WEBHOOK_ALLOW_PRIVATE_TARGETS ile acikca ezilebilir.
   */
  getUrlPolicy(): WebhookUrlPolicy {
    const isProduction = this.config.get<string>('NODE_ENV') === 'production';
    const flag = (key: string) => {
      const raw = this.config.get<string>(key);
      return raw === undefined || raw === '' ? !isProduction : raw === 'true';
    };
    return {
      allowHttp: flag('WEBHOOK_ALLOW_HTTP'),
      allowPrivate: flag('WEBHOOK_ALLOW_PRIVATE_TARGETS'),
    };
  }

  /**
   * Kayit aninda URL dogrulamasi (sema + IP-literal/localhost). Guvensizse 400 doner.
   * DNS'e bagli kontrol her gonderimde yeniden yapilir (kayit sonrasi DNS degisebilir).
   */
  assertUrlAllowed(url: string): void {
    try {
      parseWebhookUrl(url, this.getUrlPolicy());
    } catch (err) {
      if (err instanceof UnsafeWebhookUrlError) {
        throw new BadRequestException(MESSAGES.admin.webhooks.error.unsafeUrl);
      }
      throw err;
    }
  }

  // ---------------------------------------------------------------------------
  // Dispatch
  // ---------------------------------------------------------------------------

  /**
   * Belirli bir partnere ve o partner ile ilişkili admin tanımlı webhook'lara event'i gönderir.
   */
  async dispatchToPartner(partnerId: Types.ObjectId, event: string, payload: unknown): Promise<void> {
    const partnerIdStr = partnerId.toString();

    // 1. Partner detayını al
    const partner = await this.partnerModel.findById(partnerId);
    if (!partner) {
      this.logger.warn(`Webhook gonderimi icin partner bulunamadi: ${partnerIdStr}`);
      return;
    }

    // 2. Partnerin kendi webhook entegrasyonu varsa gönder
    if (partner.webhookUrl) {
      this.dispatch({
        url: partner.webhookUrl,
        secret: this.partnerCredentials.decryptWebhookSecret(partner.webhookSecret),
        event,
        payload,
        partnerId: partner._id,
      }).catch((err) =>
        this.logger.error(`Partner webhook gonderim hatasi (partner: ${partnerIdStr}, event: ${event}):`, err),
      );
    }

    // 3. Admin'in bu partner için (veya global) tanımladığı aktif webhook'ları bul ve gönder
    const adminWebhooks = await this.webhookModel.find({
      isActive: true,
      events: event,
      $or: [{ partnerId: null }, { partnerId: partner._id }],
    });

    for (const webhook of adminWebhooks) {
      this.dispatch({
        url: webhook.url,
        secret: this.partnerCredentials.decryptWebhookSecret(webhook.secret),
        event,
        payload,
        webhookId: webhook._id,
      }).catch((err) =>
        this.logger.error(
          `Admin webhook gonderim hatasi (webhook: ${webhook._id.toString()}, event: ${event}):`,
          err,
        ),
      );
    }
  }

  /**
   * Tekil webhook dispatch: teslimat kaydini olusturur ve ilk denemeyi arka planda baslatir.
   * Basarisiz denemeler ustel bekleme ile kalici olarak yeniden planlanir (bkz. retryDueDeliveries).
   */
  async dispatch(options: {
    url: string;
    secret: string;
    event: string;
    payload: unknown;
    webhookId?: Types.ObjectId;
    partnerId?: Types.ObjectId;
  }): Promise<WebhookDeliveryDocument> {
    const { url, secret, event, payload, webhookId, partnerId } = options;

    const rawBody = JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      data: payload,
    });

    // Delivery kaydı (Pending). nextAttemptAt bir "emniyet agi": surec ilk denemeden once
    // olurse periyodik is bu kaydi kilit suresi sonunda devralir.
    const delivery = await this.webhookDeliveryModel.create({
      webhookId,
      partnerId,
      event,
      url,
      requestBody: rawBody,
      status: 'pending',
      attempt: 0,
      nextAttemptAt: new Date(Date.now() + this.lockMs),
    });

    if (this.sendQueue.length < MAX_QUEUED_SENDS) {
      void this.runLimited(() =>
        this.claimAndSend(delivery._id, { url, secret, event, rawBody }),
      ).catch((err) =>
        this.logger.error(
          `Webhook background gonderim hatasi (${url}):`,
          err instanceof Error ? err.stack : String(err),
        ),
      );
    } else {
      this.logger.warn(
        `Webhook gonderim kuyrugu dolu (${MAX_QUEUED_SENDS}); teslimat periyodik ise birakildi: ${delivery._id.toString()}`,
      );
    }

    return delivery;
  }

  // ---------------------------------------------------------------------------
  // Esanlilik siniri
  // ---------------------------------------------------------------------------

  /** En fazla `maxConcurrency` gonderim ayni anda calisir; fazlasi sirada bekler. */
  private async runLimited<T>(task: () => Promise<T>): Promise<T> {
    if (this.activeSends >= this.maxConcurrency) {
      await new Promise<void>((resolve) => this.sendQueue.push(resolve));
    }
    this.activeSends++;
    try {
      return await task();
    } finally {
      this.activeSends--;
      this.sendQueue.shift()?.();
    }
  }

  // ---------------------------------------------------------------------------
  // Gonderim + durum makinesi
  // ---------------------------------------------------------------------------

  /**
   * Teslimati atomik olarak ustlenir (kilit + deneme sayaci) ve gonderir.
   * Kilit baskasindaysa veya teslimat artik `pending` degilse hicbir sey yapmaz.
   */
  private async claimAndSend(
    deliveryId: Types.ObjectId,
    context: SendContext,
  ): Promise<void> {
    const now = new Date();
    const claimed = await this.webhookDeliveryModel.findOneAndUpdate(
      {
        _id: deliveryId,
        status: 'pending',
        $or: [{ lockedUntil: null }, { lockedUntil: { $lte: now } }],
      },
      {
        $set: { lockedUntil: new Date(now.getTime() + this.lockMs) },
        $inc: { attempt: 1 },
      },
      { returnDocument: 'after' },
    );
    if (!claimed) return;

    await this.sendClaimed(claimed, context);
  }

  private async sendClaimed(
    delivery: WebhookDeliveryDocument,
    context: SendContext,
  ): Promise<void> {
    const attempt = delivery.attempt;

    try {
      const target = await resolveWebhookTarget(context.url, this.getUrlPolicy());
      const result = await this.post(target, context);
      await this.webhookDeliveryModel.updateOne(
        { _id: delivery._id },
        {
          $set: {
            status: 'success',
            responseStatus: result.status,
            responseBody: result.body.slice(0, STORED_RESPONSE_CHARS),
            duration: result.duration,
          },
          $unset: { lockedUntil: 1, nextAttemptAt: 1, errorMessage: 1 },
        },
      );
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      const responseStatus =
        err instanceof WebhookHttpError ? err.status : undefined;
      // Guvensiz hedef kalici hatadir — yeniden denemek anlamsiz
      const permanent = err instanceof UnsafeWebhookUrlError;
      const exhausted = attempt >= this.maxAttempts;

      if (permanent || exhausted) {
        this.logger.error(
          `Webhook teslimati basarisiz (${context.url}, deneme ${attempt}/${this.maxAttempts}): ${errorMessage}`,
        );
        await this.webhookDeliveryModel.updateOne(
          { _id: delivery._id },
          {
            $set: {
              status: 'failed',
              errorMessage: errorMessage.slice(0, 500),
              ...(responseStatus !== undefined ? { responseStatus } : {}),
            },
            $unset: { lockedUntil: 1, nextAttemptAt: 1 },
          },
        );
        return;
      }

      const delayMs = computeWebhookBackoffMs(attempt, this.retryBaseDelayMs);
      this.logger.warn(
        `Webhook denemesi basarisiz (${context.url}, deneme ${attempt}/${this.maxAttempts}); ` +
          `${Math.round(delayMs / 1000)}sn sonra tekrar denenecek. Hata: ${errorMessage}`,
      );
      await this.webhookDeliveryModel.updateOne(
        { _id: delivery._id },
        {
          $set: {
            errorMessage: errorMessage.slice(0, 500),
            nextAttemptAt: new Date(Date.now() + delayMs),
            ...(responseStatus !== undefined ? { responseStatus } : {}),
          },
          $unset: { lockedUntil: 1 },
        },
      );
    }
  }

  /**
   * HMAC imzali POST. Baglanti dogrulanmis IP'ye pin'lenir (DNS rebinding yok), redirect
   * takip edilmez, tek bir zaman asimi baglanti + basliklar + govdenin tamamini kapsar ve
   * yanit govdesi MAX_RESPONSE_BYTES ile sinirlidir.
   */
  private post(target: ResolvedWebhookTarget, context: SendContext): Promise<SendResult> {
    const { url } = target;
    const signature = `sha256=${createHmac('sha256', context.secret).update(context.rawBody).digest('hex')}`;
    const body = Buffer.from(context.rawBody);
    const startTime = Date.now();
    const timeoutMs = this.timeoutMs;

    const pinnedLookup: LookupFunction = (_hostname, options, callback) => {
      if (typeof options === 'object' && options.all) {
        callback(null, [{ address: target.address, family: target.family }]);
      } else {
        callback(null, target.address, target.family);
      }
    };

    return new Promise<SendResult>((resolve, reject) => {
      let settled = false;
      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn();
      };

      const transport = url.protocol === 'https:' ? https : http;
      const request = transport.request(
        {
          protocol: url.protocol,
          hostname: url.hostname.replace(/^\[|\]$/g, ''),
          port: url.port || undefined,
          path: `${url.pathname}${url.search}`,
          method: 'POST',
          lookup: pinnedLookup,
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': body.length,
            'User-Agent': 'animaiot-webhooks/1',
            'x-animaiot-event': context.event,
            'x-animaiot-signature': signature,
          },
        },
        (response) => {
          const status = response.statusCode ?? 0;
          const chunks: Buffer[] = [];
          let received = 0;

          const complete = () => {
            const text = Buffer.concat(chunks).toString('utf8');
            const duration = Date.now() - startTime;
            if (status >= 200 && status < 300) {
              finish(() => resolve({ status, body: text, duration }));
            } else if (status >= 300 && status < 400) {
              finish(() =>
                reject(new WebhookHttpError(status, `HTTP ${status}: redirect not followed`)),
              );
            } else {
              finish(() =>
                reject(new WebhookHttpError(status, `HTTP ${status}: ${text.slice(0, 200)}`)),
              );
            }
          };

          response.on('data', (chunk: Buffer) => {
            received += chunk.length;
            if (received <= MAX_RESPONSE_BYTES) {
              chunks.push(chunk);
            } else {
              // Sinir asildi — kalanini okumadan baglantiyi kes, eldeki durumla sonuclandir
              response.destroy();
              complete();
            }
          });
          response.on('end', complete);
          response.on('error', (err) => finish(() => reject(err)));
        },
      );

      const timer = setTimeout(() => {
        request.destroy(new Error(`timeout after ${timeoutMs}ms`));
      }, timeoutMs);

      request.on('error', (err) => finish(() => reject(err)));
      request.end(body);
    });
  }

  // ---------------------------------------------------------------------------
  // Kalici retry isi
  // ---------------------------------------------------------------------------

  /**
   * Suresi gelmis bekleyen teslimatlari yeniden surer. Retry durumu DB'dedir; surec yeniden
   * baslasa da teslimat `pending` olarak takili kalmaz. Her teslimat atomik kilitle
   * ustlenildigi icin birden fazla instance ayni teslimati iki kez gondermez.
   */
  @Interval('webhook-retry', RETRY_JOB_INTERVAL_MS)
  async retryDueDeliveries(): Promise<void> {
    if (this.retryJobRunning) return;
    this.retryJobRunning = true;
    try {
      const sends: Promise<void>[] = [];
      for (let i = 0; i < RETRY_JOB_BATCH; i++) {
        const now = new Date();
        const claimed = await this.webhookDeliveryModel.findOneAndUpdate(
          {
            status: 'pending',
            nextAttemptAt: { $lte: now },
            $or: [{ lockedUntil: null }, { lockedUntil: { $lte: now } }],
          },
          {
            $set: { lockedUntil: new Date(now.getTime() + this.lockMs) },
            $inc: { attempt: 1 },
          },
          { sort: { nextAttemptAt: 1 }, returnDocument: 'after' },
        );
        if (!claimed) break;

        sends.push(
          this.runLimited(async () => {
            const context = await this.rebuildContext(claimed);
            if (context) await this.sendClaimed(claimed, context);
          }).catch((err) =>
            this.logger.error(
              `Webhook retry hatasi (${claimed._id.toString()}):`,
              err instanceof Error ? err.stack : String(err),
            ),
          ),
        );
      }
      await Promise.all(sends);
    } catch (err) {
      this.logger.error(
        'Webhook retry isi hatasi',
        err instanceof Error ? err.stack : String(err),
      );
    } finally {
      this.retryJobRunning = false;
    }
  }

  /**
   * Retry icin imza sirrini guncel webhook/partner kaydindan yeniden cozer (sir teslimat
   * kaydinda saklanmaz). Kaynak silinmis/devre disi ise teslimat basarisiz kapatilir.
   */
  private async rebuildContext(
    delivery: WebhookDeliveryDocument,
  ): Promise<SendContext | null> {
    let secret: string | undefined;

    if (delivery.webhookId) {
      const webhook = await this.webhookModel.findById(delivery.webhookId);
      if (webhook?.isActive) {
        secret = this.partnerCredentials.decryptWebhookSecret(webhook.secret);
      }
    } else if (delivery.partnerId) {
      const partner = await this.partnerModel.findById(delivery.partnerId);
      if (partner?.webhookUrl) {
        secret = this.partnerCredentials.decryptWebhookSecret(partner.webhookSecret);
      }
    }

    if (!secret || !delivery.requestBody) {
      await this.webhookDeliveryModel.updateOne(
        { _id: delivery._id },
        {
          $set: { status: 'failed', errorMessage: 'webhook source no longer available' },
          $unset: { lockedUntil: 1, nextAttemptAt: 1 },
        },
      );
      return null;
    }

    return {
      url: delivery.url,
      secret,
      event: delivery.event,
      rawBody: delivery.requestBody,
    };
  }
}

/** 2xx disi HTTP yaniti — durum kodu teslimat kaydina yazilir. */
export class WebhookHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'WebhookHttpError';
  }
}
