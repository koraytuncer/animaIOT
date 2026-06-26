import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomBytes } from 'crypto';
import { Webhook, WebhookDocument } from './schemas/webhook.schema';
import { WebhookDelivery, WebhookDeliveryDocument } from './schemas/webhook-delivery.schema';
import { CreateWebhookDto, UpdateWebhookDto } from './admin-new.dto';

@Injectable()
export class AdminWebhooksService {
  constructor(
    @InjectModel(Webhook.name)
    private webhookModel: Model<WebhookDocument>,
    @InjectModel(WebhookDelivery.name)
    private webhookDeliveryModel: Model<WebhookDeliveryDocument>,
  ) {}

  /** Tum webhook'lari listele, firma bilgisiyle birlikte. */
  async listWebhooks() {
    return this.webhookModel
      .find()
      .populate('firmId', 'name')
      .sort({ createdAt: -1 });
  }

  /** Tekil webhook detayini getir. */
  async getWebhook(id: string) {
    const webhook = await this.webhookModel.findById(id);
    if (!webhook) {
      throw new NotFoundException('Webhook bulunamadi');
    }
    return webhook;
  }

  /** Yeni webhook olustur (otomatik secret uretilir). */
  async createWebhook(dto: CreateWebhookDto) {
    const secret = `whsec_${randomBytes(24).toString('hex')}`;

    return this.webhookModel.create({
      name: dto.name,
      url: dto.url,
      events: dto.events,
      isActive: dto.isActive ?? true,
      secret,
    });
  }

  /** Webhook guncelle. */
  async updateWebhook(id: string, dto: UpdateWebhookDto) {
    const webhook = await this.webhookModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!webhook) {
      throw new NotFoundException('Webhook bulunamadi');
    }
    return webhook;
  }

  /** Webhook sil. */
  async removeWebhook(id: string) {
    const webhook = await this.webhookModel.findByIdAndDelete(id);
    if (!webhook) {
      throw new NotFoundException('Webhook bulunamadi');
    }
  }

  /** Webhook'a ait teslimat kayitlarini listele. */
  async getDeliveries(webhookId: string) {
    return this.webhookDeliveryModel
      .find({ webhookId: new Types.ObjectId(webhookId) })
      .sort({ createdAt: -1 });
  }

  /** Test teslimat kaydi olustur (gercek HTTP cagrisi yapilmaz). */
  async testWebhook(webhookId: string) {
    const webhook = await this.webhookModel.findById(webhookId);
    if (!webhook) {
      throw new NotFoundException('Webhook bulunamadi');
    }

    return this.webhookDeliveryModel.create({
      webhookId: new Types.ObjectId(webhookId),
      event: 'test.ping',
      url: webhook.url,
      requestBody: JSON.stringify({ event: 'test.ping', timestamp: new Date().toISOString() }),
      status: 'pending',
    });
  }
}
