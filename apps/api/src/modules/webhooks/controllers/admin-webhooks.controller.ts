import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AccountType } from '@repo/types';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { ResponseMessage } from '../../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../../common/messages';
import { ParseObjectIdPipe } from '../../../common/pipes/parse-object-id.pipe';
import { WebhooksService } from '../services/webhooks.service';
import { CreateWebhookDto, UpdateWebhookDto } from '../dto/webhooks.dto';

@Controller('admin/webhooks')
@UseGuards(JwtAuthGuard)
@Roles(AccountType.Admin)
export class AdminWebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Get()
  listWebhooks() {
    return this.webhooksService.list();
  }

  @Get(':id')
  getWebhook(@Param('id') id: string) {
    return this.webhooksService.get(id);
  }

  @Post()
  @ResponseMessage(MESSAGES.admin.webhooks.success.created)
  createWebhook(@Body() dto: CreateWebhookDto) {
    return this.webhooksService.create(dto);
  }

  @Put(':id')
  @ResponseMessage(MESSAGES.admin.webhooks.success.updated)
  updateWebhook(@Param('id') id: string, @Body() dto: UpdateWebhookDto) {
    return this.webhooksService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage(MESSAGES.admin.webhooks.success.deleted)
  removeWebhook(@Param('id') id: string) {
    return this.webhooksService.remove(id);
  }

  @Get(':id/deliveries')
  getWebhookDeliveries(
    @Param('id', ParseObjectIdPipe) id: string,
    @Query('limit') limit?: string,
  ) {
    return this.webhooksService.getDeliveries(
      id,
      limit === undefined ? undefined : Number(limit),
    );
  }

  @Post(':id/test')
  @ResponseMessage(MESSAGES.admin.webhooks.success.tested)
  testWebhook(@Param('id') id: string) {
    return this.webhooksService.test(id);
  }
}
