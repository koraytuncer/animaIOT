import { Module } from '@nestjs/common';
import { PartnerCredentialsService } from './services/partner-credentials.service';

/** Partner API key / webhook secret islemleri — WebhooksModule gibi hafif tuketiciler icin. */
@Module({
  providers: [PartnerCredentialsService],
  exports: [PartnerCredentialsService],
})
export class PartnerCredentialsModule {}
