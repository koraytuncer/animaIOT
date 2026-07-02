import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { createHmac } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { Webhook, WebhookDocument } from '../schemas/webhook.schema';
import { WebhookDelivery, WebhookDeliveryDocument } from '../schemas/webhook-delivery.schema';
import { Firma, FirmaDocument } from '../../firms/firma.schema';

@Injectable()
export class WebhookDispatcherService {
  private readonly logger = new Logger(WebhookDispatcherService.name);

  constructor(
    @InjectModel(Webhook.name) private readonly webhookModel: Model<WebhookDocument>,
    @InjectModel(WebhookDelivery.name) private readonly webhookDeliveryModel: Model<WebhookDeliveryDocument>,
    @InjectModel(Firma.name) private readonly firmaModel: Model<FirmaDocument>,
    private readonly config: ConfigService,
  ) {}

  /**
   * Belirli bir firmaya ve o firma ile ilişkili admin tanımlı webhook'lara event'i gönderir.
   */
  async dispatchToFirma(firmaId: Types.ObjectId, event: string, payload: unknown): Promise<void> {
    const firmaIdStr = firmaId.toString();

    // 1. Firma detayını al
    const firma = await this.firmaModel.findById(firmaId);
    if (!firma) {
      this.logger.warn(`Webhook gonderimi icin firma bulunamadi: ${firmaIdStr}`);
      return;
    }

    // 2. Firmanın kendi webhook entegrasyonu varsa gönder
    if (firma.webhookUrl) {
      this.dispatch({
        url: firma.webhookUrl,
        secret: firma.webhookSecret || '',
        event,
        payload,
        firmaId: firma._id,
      }).catch((err) =>
        this.logger.error(`Firma webhook gonderim hatasi (firma: ${firmaIdStr}, event: ${event}):`, err),
      );
    }

    // 3. Admin'in bu firma için (veya global) tanımladığı aktif webhook'ları bul ve gönder
    const adminWebhooks = await this.webhookModel.find({
      isActive: true,
      events: event,
      $or: [{ firmId: null }, { firmId: firma._id }],
    });

    for (const webhook of adminWebhooks) {
      this.dispatch({
        url: webhook.url,
        secret: webhook.secret,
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
   * Düşük seviyeli tekil webhook dispatch işlemi (timeout, HMAC imzalama, retry ve veritabanı loglama).
   */
  async dispatch(options: {
    url: string;
    secret: string;
    event: string;
    payload: unknown;
    webhookId?: Types.ObjectId;
    firmaId?: Types.ObjectId;
  }): Promise<WebhookDeliveryDocument> {
    const { url, event, payload, webhookId, firmaId } = options;

    const rawBody = JSON.stringify({
      event,
      timestamp: new Date().toISOString(),
      data: payload,
    });

    // Delivery kaydı oluştur (Pending)
    const delivery = await this.webhookDeliveryModel.create({
      webhookId,
      firmaId,
      event,
      url,
      requestBody: rawBody,
      status: 'pending',
    });

    // Asenkron olarak arka planda gönderim yap
    this.sendWebhookBackground(delivery, options, rawBody).catch((err) =>
      this.logger.error(`Webhook background gonderim hatasi (${url}):`, err),
    );

    return delivery;
  }

  private async sendWebhookBackground(
    delivery: WebhookDeliveryDocument,
    options: { url: string; secret: string; event: string },
    rawBody: string,
  ): Promise<void> {
    const { url, secret, event } = options;
    const timeoutMs = Number(this.config.get<string>('WEBHOOK_TIMEOUT_MS', '10000'));
    const retryDelayMs = Number(this.config.get<string>('WEBHOOK_RETRY_DELAY_MS', '30000'));

    // HMAC signature hesapla
    const hmac = createHmac('sha256', secret);
    hmac.update(rawBody);
    const signature = `sha256=${hmac.digest('hex')}`;

    const attemptPost = async (): Promise<{
      status: number;
      body: string;
      duration: number;
    }> => {
      const startTime = Date.now();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-heyeio-event': event,
            'x-heyeio-signature': signature,
          },
          body: rawBody,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        const text = await response.text();

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${text.slice(0, 200)}`);
        }

        return {
          status: response.status,
          body: text,
          duration,
        };
      } catch (err) {
        clearTimeout(timeoutId);
        throw err;
      }
    };

    try {
      // İlk deneme
      const result = await attemptPost();
      await this.webhookDeliveryModel.updateOne(
        { _id: delivery._id },
        {
          $set: {
            status: 'success',
            responseStatus: result.status,
            responseBody: result.body.slice(0, 1000),
            duration: result.duration,
          },
        },
      );
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Webhook ilk deneme basarisiz (${url}). ${retryDelayMs / 1000}sn sonra tekrar denenecek. Hata: ${errorMessage}`);

      // Retry öncesi bekle
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));

      try {
        // İkinci deneme (Retry)
        const result = await attemptPost();
        await this.webhookDeliveryModel.updateOne(
          { _id: delivery._id },
          {
            $set: {
              status: 'success',
              responseStatus: result.status,
              responseBody: result.body.slice(0, 1000),
              duration: result.duration,
              errorMessage: undefined,
            },
          },
        );
      } catch (retryErr: unknown) {
        const retryErrorMessage = retryErr instanceof Error ? retryErr.message : String(retryErr);
        let errorStatus = 500;
        if (retryErr && typeof retryErr === 'object' && 'status' in retryErr) {
          const statusValue = (retryErr as Record<string, unknown>).status;
          if (typeof statusValue === 'number') {
            errorStatus = statusValue;
          }
        }
        this.logger.error(`Webhook retry da basarisiz (${url}). Hata: ${retryErrorMessage}`);
        await this.webhookDeliveryModel.updateOne(
          { _id: delivery._id },
          {
            $set: {
              status: 'failed',
              errorMessage: retryErrorMessage,
              responseStatus: errorStatus,
            },
          },
        );
      }
    }
  }
}
