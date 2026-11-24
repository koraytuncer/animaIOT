import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';
import { MESSAGES } from '../../../common/messages';
import { PartnerCredentialsService } from '../../partners/services/partner-credentials.service';
import { CreateWebhookDto, UpdateWebhookDto } from '../dto/webhooks.dto';
import {
  WebhookDelivery,
  WebhookDeliveryDocument,
} from '../schemas/webhook-delivery.schema';
import { Webhook, WebhookDocument } from '../schemas/webhook.schema';
import { WebhookDispatcherService } from './webhook-dispatcher.service';

export const WEBHOOK_DELIVERIES_DEFAULT_LIMIT = 50;
export const WEBHOOK_DELIVERIES_MAX_LIMIT = 200;

@Injectable()
export class WebhooksService {
  constructor(
    @InjectModel(Webhook.name)
    private webhookModel: Model<WebhookDocument>,
    @InjectModel(WebhookDelivery.name)
    private webhookDeliveryModel: Model<WebhookDeliveryDocument>,
    private readonly webhookDispatcher: WebhookDispatcherService,
    private readonly credentials: PartnerCredentialsService,
  ) {}

  private toPublicWebhook(webhook: WebhookDocument) {
    const doc = webhook.toObject();
    return {
      ...doc,
      secret: this.credentials.maskWebhookSecret(doc.secretHint),
    };
  }

  async list() {
    const webhooks = await this.webhookModel
      .find()
      .populate('partnerId', 'name')
      .sort({ createdAt: -1 });
    return webhooks.map((w) => this.toPublicWebhook(w));
  }

  async get(id: string) {
    const webhook = await this.webhookModel.findById(id);
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }
    return this.toPublicWebhook(webhook);
  }

  async create(dto: CreateWebhookDto) {
    // SSRF: ic ag / localhost / http (prod) hedefleri kayit aninda reddedilir
    this.webhookDispatcher.assertUrlAllowed(dto.url);
    const issued = this.credentials.issueWebhookSecret();
    const webhook = await this.webhookModel.create({
      name: dto.name,
      url: dto.url,
      events: dto.events,
      isActive: dto.isActive ?? true,
      secret: issued.stored.secret,
      secretHint: issued.stored.secretHint,
    });
    return { ...this.toPublicWebhook(webhook), secret: issued.raw };
  }

  async update(id: string, dto: UpdateWebhookDto) {
    if (dto.url !== undefined) this.webhookDispatcher.assertUrlAllowed(dto.url);
    const webhook = await this.webhookModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }
    return this.toPublicWebhook(webhook);
  }

  async remove(id: string) {
    const webhook = await this.webhookModel.findByIdAndUpdate(
      id,
      softDeletePatch(),
    );
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }
  }

  /** Teslimat gecmisi — en yeni once, sinirli (varsayilan 50, en fazla 200). */
  async getDeliveries(webhookId: string, limit?: number) {
    const safeLimit =
      limit !== undefined && Number.isInteger(limit) && limit > 0
        ? Math.min(limit, WEBHOOK_DELIVERIES_MAX_LIMIT)
        : WEBHOOK_DELIVERIES_DEFAULT_LIMIT;
    return this.webhookDeliveryModel
      .find({ webhookId })
      .sort({ createdAt: -1 })
      .limit(safeLimit);
  }

  async test(webhookId: string) {
    const webhook = await this.webhookModel.findById(webhookId);
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }

    return this.webhookDispatcher.dispatch({
      url: webhook.url,
      secret: this.credentials.decryptWebhookSecret(webhook.secret),
      event: 'test.ping',
      payload: { ping: true },
      webhookId: webhook._id,
    });
  }
}
