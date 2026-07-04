import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomBytes } from 'crypto';
import { MESSAGES } from '../../../common/messages';
import { Webhook, WebhookDocument } from '../schemas/webhook.schema';
import { WebhookDelivery, WebhookDeliveryDocument } from '../schemas/webhook-delivery.schema';
import { CreateWebhookDto, UpdateWebhookDto } from '../dto/webhooks.dto';
import { WebhookDispatcherService } from './webhook-dispatcher.service';
import { softDeletePatch } from '../../../common/database/soft-delete.plugin';

@Injectable()
export class WebhooksService {
  constructor(
    @InjectModel(Webhook.name)
    private webhookModel: Model<WebhookDocument>,
    @InjectModel(WebhookDelivery.name)
    private webhookDeliveryModel: Model<WebhookDeliveryDocument>,
    private readonly webhookDispatcher: WebhookDispatcherService,
  ) {}

  async list() {
    return this.webhookModel
      .find()
      .populate('firmId', 'name')
      .sort({ createdAt: -1 });
  }

  async get(id: string) {
    const webhook = await this.webhookModel.findById(id);
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }
    return webhook;
  }

  async create(dto: CreateWebhookDto) {
    const secret = `whsec_${randomBytes(24).toString('hex')}`;

    return this.webhookModel.create({
      name: dto.name,
      url: dto.url,
      events: dto.events,
      isActive: dto.isActive ?? true,
      secret,
    });
  }

  async update(id: string, dto: UpdateWebhookDto) {
    const webhook = await this.webhookModel.findByIdAndUpdate(id, dto, {
      returnDocument: 'after',
    });
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }
    return webhook;
  }

  async remove(id: string) {
    const webhook = await this.webhookModel.findByIdAndUpdate(id, softDeletePatch());
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }
  }

  async getDeliveries(webhookId: string) {
    return this.webhookDeliveryModel
      .find({ webhookId: new Types.ObjectId(webhookId) })
      .sort({ createdAt: -1 });
  }

  async test(webhookId: string) {
    const webhook = await this.webhookModel.findById(webhookId);
    if (!webhook) {
      throw new NotFoundException(MESSAGES.admin.webhooks.error.notFound);
    }

    return this.webhookDispatcher.dispatch({
      url: webhook.url,
      secret: webhook.secret,
      event: 'test.ping',
      payload: { ping: true },
      webhookId: webhook._id,
    });
  }
}
