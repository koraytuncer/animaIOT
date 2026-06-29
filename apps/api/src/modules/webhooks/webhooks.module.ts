import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { Webhook, WebhookSchema } from './schemas/webhook.schema';
import { WebhookDelivery, WebhookDeliverySchema } from './schemas/webhook-delivery.schema';
import { WebhooksService } from './services/webhooks.service';
import { AdminWebhooksController } from './controllers/admin-webhooks.controller';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Webhook.name, schema: WebhookSchema },
      { name: WebhookDelivery.name, schema: WebhookDeliverySchema },
    ]),
    AuthModule,
  ],
  controllers: [AdminWebhooksController],
  providers: [WebhooksService, RolesGuard],
  exports: [WebhooksService, MongooseModule],
})
export class WebhooksModule {}
