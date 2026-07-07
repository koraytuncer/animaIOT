import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { PartnerCredentialsModule } from '../partners/partner-credentials.module';
import { Webhook, WebhookSchema } from './schemas/webhook.schema';
import { WebhookDelivery, WebhookDeliverySchema } from './schemas/webhook-delivery.schema';
import { WebhooksService } from './services/webhooks.service';
import { WebhookDispatcherService } from './services/webhook-dispatcher.service';
import { AdminWebhooksController } from './controllers/admin-webhooks.controller';
import { Partner, PartnerSchema } from '../partners/partner.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Webhook.name, schema: WebhookSchema },
      { name: WebhookDelivery.name, schema: WebhookDeliverySchema },
      { name: Partner.name, schema: PartnerSchema },
    ]),
    AuthModule,
    PartnerCredentialsModule,
  ],
  controllers: [AdminWebhooksController],
  providers: [WebhooksService, WebhookDispatcherService],
  exports: [WebhooksService, WebhookDispatcherService, MongooseModule],
})
export class WebhooksModule {}
